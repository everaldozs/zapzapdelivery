import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { verificarAutenticacao } from '@/lib/auth-utils';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: NextRequest) {
  try {
    console.log('=== DEBUG ACEITAR PEDIDO API ===');
    console.log('Timestamp:', new Date().toISOString());
    
    // Verificar autenticação
    const authResult = await verificarAutenticacao(request);
    console.log('Auth result:', { isAuthenticated: authResult.isAuthenticated, error: authResult.error });
    
    if (!authResult.isAuthenticated) {
      console.log('❌ Falha na autenticação');
      return NextResponse.json(
        { success: false, error: authResult.error },
        { status: 401 }
      );
    }

    const body = await request.json();
    console.log('Body recebido:', body);
    
    const { codigoPedido, codigoEntregador } = body;

    if (!codigoPedido || !codigoEntregador) {
      console.log('❌ Parâmetros faltando:', { codigoPedido, codigoEntregador });
      return NextResponse.json(
        { error: 'Código do pedido e código do entregador são obrigatórios' },
        { status: 400 }
      );
    }

    console.log('✅ Parâmetros válidos:', { codigoPedido, codigoEntregador });

    // Verificar se o entregador existe e está ativo
    console.log('🔍 Verificando entregador...');
    const { data: entregador, error: entregadorError } = await supabase
      .from('entregadores')
      .select('codigo, nome, status, codigo_estabelecimento')
      .eq('codigo', codigoEntregador)
      .eq('status', 'ativo')
      .single();

    console.log('Resultado entregador:', { entregador, error: entregadorError?.message });

    if (entregadorError || !entregador) {
      console.log('❌ Entregador não encontrado ou inativo');
      return NextResponse.json(
        { error: 'Entregador não encontrado ou inativo' },
        { status: 404 }
      );
    }

    // Verificar se o pedido existe e está disponível para aceite
    console.log('🔍 Verificando pedido...');
    const { data: pedido, error: pedidoError } = await supabase
      .from('pedidos')
      .select('codigo, numero_do_pedido, status, forma_de_entrega, codigo_do_estabelecimento')
      .eq('codigo', codigoPedido)
      .eq('codigo_do_estabelecimento', entregador.codigo_estabelecimento)
      .ilike('forma_de_entrega', '%delivery%')
      .eq('status', 'pedido_pronto')
      .single();

    console.log('Resultado pedido (com filtros):', { pedido, error: pedidoError?.message });

    if (pedidoError || !pedido) {
      console.log('❌ Pedido não encontrado com os filtros. Buscando diagnóstico...');
      // Diagnóstico: buscar pedido sem filtros para entender o motivo
      const { data: pedidoSemFiltro, error: pedidoSemFiltroError } = await supabase
        .from('pedidos')
        .select('codigo, numero_do_pedido, status, forma_de_entrega, codigo_do_estabelecimento')
        .eq('codigo', codigoPedido)
        .maybeSingle();

      console.log('Diagnóstico pedido (sem filtros):', { pedidoSemFiltro, error: pedidoSemFiltroError?.message });

      if (!pedidoSemFiltro) {
        return NextResponse.json(
          { error: 'Pedido não encontrado' },
          { status: 404 }
        );
      }

      const formaOk = (pedidoSemFiltro.forma_de_entrega || '').toLowerCase().includes('delivery');
      const statusOk = pedidoSemFiltro.status === 'pedido_pronto';
      const mesmoEstabelecimento = pedidoSemFiltro.codigo_do_estabelecimento === entregador.codigo_estabelecimento;

      if (!mesmoEstabelecimento) {
        return NextResponse.json(
          { error: 'Pedido pertence a outro estabelecimento. Não é possível aceitar.' },
          { status: 403 }
        );
      }

      if (!formaOk && !statusOk) {
        return NextResponse.json(
          { error: `Pedido encontrado, mas indisponível para aceite: status atual "${pedidoSemFiltro.status}", forma de entrega "${pedidoSemFiltro.forma_de_entrega || 'não informada'}"` },
          { status: 409 }
        );
      }

      if (!formaOk) {
        return NextResponse.json(
          { error: `Pedido não é de delivery (forma atual: "${pedidoSemFiltro.forma_de_entrega}")` },
          { status: 409 }
        );
      }

      if (!statusOk) {
        return NextResponse.json(
          { error: `Pedido não está pronto para entrega (status atual: "${pedidoSemFiltro.status}")` },
          { status: 409 }
        );
      }

      // Se chegou aqui, foi algum erro inesperado
      return NextResponse.json(
        { error: 'Pedido não disponível para aceite por motivo desconhecido' },
        { status: 409 }
      );
    }

    console.log('✅ Pedido válido encontrado');

    // Atualizar o status do pedido para "saiu_para_entrega" e adicionar o entregador
    console.log('🔄 Atualizando status do pedido e adicionando entregador...');
    const { data: pedidoAtualizado, error: updateError } = await supabase
      .from('pedidos')
      .update({ 
        status: 'saiu_para_entrega',
        codigo_entregador: entregador.codigo,
        data_ultima_alteracao: new Date().toISOString()
      })
      .eq('codigo', codigoPedido)
      .select()
      .single();

    console.log('Resultado atualização:', { pedidoAtualizado, error: updateError?.message });

    if (updateError) {
      console.log('❌ Erro ao atualizar pedido');
      return NextResponse.json(
        { error: 'Erro ao atualizar status do pedido' },
        { status: 500 }
      );
    }

    console.log('✅ Pedido aceito com sucesso!');
    return NextResponse.json({
      success: true,
      message: 'Pedido aceito com sucesso',
      pedido: pedidoAtualizado,
      entregador: {
        codigo: entregador.codigo,
        nome: entregador.nome
      }
    });

  } catch (error) {
    console.error('❌ Erro na API aceitar-pedido:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}