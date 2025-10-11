import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { verificarAutenticacao } from '@/lib/auth-utils';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(request: NextRequest) {
  try {
    // Verificar autenticação
    const authResult = await verificarAutenticacao(request);
    if (!authResult.isAuthenticated) {
      return NextResponse.json(
        { success: false, error: authResult.error },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status');
    const codigoEstabelecimento = searchParams.get('estabelecimento');
    const codigoEntregador = searchParams.get('entregador');

    // Se um código de entregador for fornecido, buscar o estabelecimento do entregador
    let estabelecimentoFiltro = codigoEstabelecimento;
    
    if (codigoEntregador) {
      const { data: entregadorData, error: entregadorError } = await supabase
        .from('entregadores')
        .select('codigo_estabelecimento')
        .eq('codigo', codigoEntregador)
        .single();

      if (entregadorError || !entregadorData) {
        return NextResponse.json(
          { success: false, error: 'Entregador não encontrado' },
          { status: 404 }
        );
      }

      estabelecimentoFiltro = entregadorData.codigo_estabelecimento;
    }

    const offset = (page - 1) * limit;

    // Construir query base
    let query = supabase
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
        estabelecimentos:codigo_do_estabelecimento (
          codigo,
          nome,
          endereco,
          telefone,
          email
        ),
        clientes:codigo_do_cliente (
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
      .eq('status', 'pedido_pronto')
      .ilike('forma_de_entrega', '%delivery%')
      .order('data_criacao', { ascending: false })
      .range(offset, offset + limit - 1);

    // Aplicar filtros
    if (status) {
      query = query.eq('status', status);
    }

    if (estabelecimentoFiltro) {
      query = query.eq('codigo_do_estabelecimento', estabelecimentoFiltro);
    }

    const { data: pedidos, error: pedidosError } = await query;

    if (pedidosError) {
      console.error('Erro ao buscar pedidos:', pedidosError);
      return NextResponse.json(
        { success: false, error: 'Erro ao buscar pedidos disponíveis' },
        { status: 500 }
      );
    }

    // Buscar total de registros para paginação
    let countQuery = supabase
      .from('pedidos')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pedido_pronto')
      .ilike('forma_de_entrega', '%delivery%');

    if (status) {
      countQuery = countQuery.eq('status', status);
    }

    if (estabelecimentoFiltro) {
      countQuery = countQuery.eq('codigo_do_estabelecimento', estabelecimentoFiltro);
    }

    const { count: totalCount } = await countQuery;

    // Buscar estabelecimentos para filtros (apenas do entregador se especificado)
    let estabelecimentosQuery = supabase
      .from('estabelecimentos')
      .select('codigo, nome');

    if (estabelecimentoFiltro) {
      estabelecimentosQuery = estabelecimentosQuery.eq('codigo', estabelecimentoFiltro);
    }

    const { data: estabelecimentos, error: estabelecimentosError } = await estabelecimentosQuery;

    if (estabelecimentosError) {
      console.error('Erro ao buscar estabelecimentos:', estabelecimentosError);
    }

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
      estabelecimentos: estabelecimentos || [],
      pagination: {
        page,
        limit,
        total: totalCount || 0,
        totalPages: Math.ceil((totalCount || 0) / limit)
      }
    });

  } catch (error) {
    console.error('Erro interno:', error);
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}