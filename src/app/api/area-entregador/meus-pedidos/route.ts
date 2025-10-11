import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { verificarAutenticacao } from '@/lib/auth-utils';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(request: NextRequest) {
  try {
    console.log('=== API MEUS PEDIDOS ===');
    
    // Verificar autenticação
    const authResult = await verificarAutenticacao(request);
    if (!authResult.isAuthenticated) {
      console.log('❌ Usuário não autenticado');
      return NextResponse.json(
        { success: false, error: authResult.error },
        { status: 401 }
      );
    }

    const usuario = authResult.usuario;
    console.log('✅ Usuário autenticado:', usuario.email);

    // Verificar se é entregador (case-insensitive)
    const tipoUsuario = (usuario.tipo_usuario || '').toLowerCase();
    if (tipoUsuario !== 'entregador') {
      console.log('❌ Usuário não é entregador. Tipo atual:', usuario.tipo_usuario);
      return NextResponse.json(
        { success: false, error: 'Acesso negado. Apenas entregadores podem acessar esta funcionalidade.' },
        { status: 403 }
      );
    }

    // Buscar entregador pelo email do usuário
    const { data: entregador, error: entregadorError } = await supabase
      .from('entregadores')
      .select('codigo, nome, codigo_estabelecimento')
      .eq('email', usuario.email)
      .eq('status', 'ativo')
      .single();

    if (entregadorError || !entregador) {
      console.log('❌ Entregador não encontrado:', entregadorError?.message);
      return NextResponse.json(
        { success: false, error: 'Entregador não encontrado' },
        { status: 404 }
      );
    }

    console.log('✅ Entregador encontrado:', entregador.codigo);

    // Buscar pedidos em andamento do entregador (aceitos mas não entregues)
    const { data: pedidos, error: pedidosError } = await supabase
      .from('pedidos')
      .select(`
        codigo,
        numero_do_pedido,
        codigo_do_estabelecimento,
        codigo_do_cliente,
        status,
        forma_de_pagamento,
        forma_de_entrega,
        valor_entrega,
        observacao,
        total_do_pedido,
        data_criacao,
        data_ultima_alteracao,
        codigo_entregador,
        estabelecimentos(
          codigo,
          nome,
          endereco,
          telefone
        ),
        clientes(
          codigo,
          nome,
          sobrenome,
          telefone,
          email,
          cpf,
          clientes_enderecos!clientes_enderecos_codigo_cliente_fkey (
            endereco,
            numero,
            bairro,
            cidade,
            uf,
            cep,
            complemento,
            principal
          )
        )
      `)
      .eq('codigo_entregador', entregador.codigo)
      .in('status', ['saiu_para_entrega'])
      .order('data_criacao', { ascending: false });

    if (pedidosError) {
      console.log('❌ Erro ao buscar pedidos:', pedidosError.message);
      return NextResponse.json(
        { success: false, error: 'Erro ao buscar pedidos' },
        { status: 500 }
      );
    }

    console.log(`✅ Encontrados ${pedidos?.length || 0} pedidos em andamento`);

    return NextResponse.json({
      success: true,
      pedidos: (pedidos || []).map((pedido: any) => {
        const enderecos = pedido?.clientes?.clientes_enderecos || [];
        const principal = enderecos.find((e: any) => e.principal) || enderecos[0];
        const partes = [
          principal?.endereco,
          principal?.numero,
          principal?.bairro,
          principal?.cidade,
          principal?.uf,
          principal?.cep
        ].filter(Boolean);
        const enderecoCliente = partes.join(', ');
        return {
          ...pedido,
          data_atualizacao: pedido.data_ultima_alteracao,
          endereco_cliente: enderecoCliente
        };
      }),
      entregador: {
        codigo: entregador.codigo,
        nome: entregador.nome
      }
    });

  } catch (error) {
    console.error('❌ Erro na API meus-pedidos:', error);
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}