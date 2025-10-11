import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { verificarAutenticacao } from '@/lib/auth-utils';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// GET - Listar pedidos completos com itens para o Kanban
export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Iniciando busca de pedidos completos...');
    
    const authResult = await verificarAutenticacao(request);
    console.log('🔐 Resultado da autenticação:', { 
      isAuthenticated: authResult.isAuthenticated,
      userId: authResult.usuario?.id,
      userType: authResult.usuario?.tipo_usuario,
      estabelecimento: authResult.usuario?.codigo_do_estabelecimento
    });
    
    if (!authResult.isAuthenticated) {
      console.log('❌ Usuário não autenticado');
      return NextResponse.json(
        { success: false, message: 'Usuário não autenticado' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';
    const estabelecimentoParam = searchParams.get('codigo_estabelecimento') || searchParams.get('estabelecimento') || '';
    console.log('📋 Parâmetros de busca:', { search, status, estabelecimentoParam });

    // Buscar pedidos com informações do cliente e estabelecimento
    let queryPedidos = supabase
      .from('pedidos')
      .select(`
        codigo,
        numero_do_pedido,
        status,
        forma_de_pagamento,
        forma_de_entrega,
        valor_entrega,
        observacao,
        total_do_pedido,
        data_criacao,
        codigo_do_estabelecimento,
        clientes:codigo_do_cliente (
          codigo,
          nome,
          sobrenome,
          telefone,
          email,
          clientes_enderecos!clientes_enderecos_codigo_cliente_fkey (
            endereco,
            numero,
            bairro,
            cidade,
            uf,
            cep,
            principal
          )
        ),
        estabelecimentos:codigo_do_estabelecimento (
          nome
        )
      `)
      .order('data_criacao', { ascending: false });

    // Filtrar por estabelecimento se o usuário não for admin
    const tipoUsuario = (authResult.usuario.tipo_usuario || '').toLowerCase();
    const isAdmin = tipoUsuario === 'admin' || tipoUsuario === 'administrador';
    if (!isAdmin) {
      console.log('👤 Usuário não é admin, filtrando por estabelecimento...');
      const estabelecimentoId = authResult.usuario.codigo_estabelecimento || authResult.usuario.codigo_do_estabelecimento;
      console.log('🏢 ID do estabelecimento encontrado:', estabelecimentoId);
      
      if (estabelecimentoId && estabelecimentoId !== 'undefined') {
        console.log('🏢 Filtrando por estabelecimento:', estabelecimentoId);
        queryPedidos = queryPedidos.eq('codigo_do_estabelecimento', estabelecimentoId);
      } else {
        console.log('❌ Usuário não possui estabelecimento associado');
        return NextResponse.json(
          { success: false, message: 'Usuário não possui estabelecimento associado' },
          { status: 400 }
        );
      }
    } else if (estabelecimentoParam) {
      console.log('🛠️ Admin aplicando filtro por estabelecimento:', estabelecimentoParam);
      queryPedidos = queryPedidos.eq('codigo_do_estabelecimento', estabelecimentoParam);
    }

    // Filtrar por status se especificado
    if (status) {
      console.log('🔍 Filtrando por status:', status);
      queryPedidos = queryPedidos.eq('status', status);
    }

    // Busca por texto
    if (search) {
      console.log('🔍 Filtrando por texto:', search);
      queryPedidos = queryPedidos.or(`numero_do_pedido.ilike.%${search}%,observacao.ilike.%${search}%`);
    }

    console.log('📊 Executando query de pedidos...');
    const { data: pedidos, error: errorPedidos } = await queryPedidos;
    console.log('📊 Resultado da query:', { 
      pedidosCount: pedidos?.length || 0, 
      error: errorPedidos?.message || 'Nenhum erro' 
    });

    if (errorPedidos) {
      console.error('❌ Erro ao buscar pedidos:', errorPedidos);
      return NextResponse.json(
        { success: false, message: 'Erro ao buscar pedidos', details: errorPedidos.message },
        { status: 500 }
      );
    }

    if (!pedidos || pedidos.length === 0) {
      return NextResponse.json({
        success: true,
        data: []
      });
    }

    // Buscar itens de todos os pedidos
    const codigosPedidos = pedidos.map(p => p.codigo);
    
    const { data: itens, error: errorItens } = await supabase
      .from('itens_pedido') // Corrigido nome da tabela
      .select(`
        codigo_pedido,
        quantidade,
        preco_unitario,
        produtos:codigo_produto (
          codigo,
          nome_do_produto,
          descricao,
          preco
        )
      `)
      .in('codigo_pedido', codigosPedidos);

    if (errorItens) {
      console.error('Erro ao buscar itens dos pedidos:', errorItens);
      return NextResponse.json(
        { success: false, message: 'Erro ao buscar itens dos pedidos' },
        { status: 500 }
      );
    }

    // Agrupar itens por pedido
    const itensPorPedido = (itens || []).reduce((acc: any, item: any) => {
      if (!acc[item.codigo_pedido]) {
        acc[item.codigo_pedido] = [];
      }
      acc[item.codigo_pedido].push({
        produto: item.produtos?.nome_do_produto || 'Produto não encontrado',
        quantidade: item.quantidade,
        preco: item.preco_unitario,
        subtotal: item.quantidade * item.preco_unitario
      });
      return acc;
    }, {});

    // Montar dados completos dos pedidos
    const pedidosCompletos = pedidos.map((pedido: any) => {
      const itensDosPedido = itensPorPedido[pedido.codigo] || [];
      const totalCalculado = itensDosPedido.reduce((sum: number, item: any) => sum + item.subtotal, 0);
      
      // Montar endereço completo do cliente
      const cliente = pedido.clientes;
      let enderecoCompleto = '';
      if (cliente && cliente.clientes_enderecos && cliente.clientes_enderecos.length > 0) {
        // Buscar endereço principal ou o primeiro disponível
        const enderecoPrincipal = cliente.clientes_enderecos.find((end: any) => end.principal) || cliente.clientes_enderecos[0];
        
        const partes = [
          enderecoPrincipal.endereco,
          enderecoPrincipal.numero,
          enderecoPrincipal.bairro,
          enderecoPrincipal.cidade,
          enderecoPrincipal.uf,
          enderecoPrincipal.cep
        ].filter(Boolean);
        enderecoCompleto = partes.join(', ');
      }

      // Montar nome completo do cliente
      let nomeCompleto = 'Cliente não encontrado';
      if (cliente) {
        nomeCompleto = cliente.nome || '';
        if (cliente.sobrenome) {
          nomeCompleto += ` ${cliente.sobrenome}`;
        }
      }

      return {
        id: parseInt(pedido.numero_do_pedido) || pedido.codigo,
        codigo: pedido.codigo,
        numero_do_pedido: pedido.numero_do_pedido,
        cliente: nomeCompleto,
        telefone: cliente?.telefone || '',
        email: cliente?.email || '',
        endereco: enderecoCompleto,
        itens: itensDosPedido,
        total: pedido.total_do_pedido || totalCalculado,
        status: pedido.status || 'pedindo',
        data: pedido.data_criacao,
        observacoes: pedido.observacao || '',
        forma_pagamento: pedido.forma_de_pagamento || 'Não informado',
        forma_entrega: pedido.forma_de_entrega || 'Não informado',
        valor_entrega: pedido.valor_entrega || 0
      };
    });

    return NextResponse.json({
      success: true,
      data: pedidosCompletos
    });

  } catch (error) {
    console.error('Erro interno:', error);
    return NextResponse.json(
      { success: false, message: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}