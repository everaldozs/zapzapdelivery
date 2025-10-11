import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { verificarAutenticacao } from '@/lib/auth-utils';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Interface para o pedido
interface PedidoData {
  codigo_do_estabelecimento: string;
  codigo_do_cliente: string;
  numero_do_pedido: string;
  status?: string;
  forma_de_pagamento?: string;
  forma_de_entrega?: string;
  valor_entrega?: number;
  observacao?: string;
  total_do_pedido?: number;
}

// GET - Listar pedidos
export async function GET(request: NextRequest) {
  try {
    const authResult = await verificarAutenticacao(request);
    
    if (!authResult.isAuthenticated) {
      return NextResponse.json(
        { success: false, message: 'Usuário não autenticado' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';
    const estabelecimentoParam = searchParams.get('codigo_estabelecimento') || searchParams.get('estabelecimento') || '';

    const offset = (page - 1) * limit;

    let query = supabase
      .from('pedidos')
      .select(`
        *,
        clientes:codigo_do_cliente (
          nome,
          telefone,
          email
        ),
        estabelecimentos:codigo_do_estabelecimento (
          nome
        )
      `)
      .order('data_criacao', { ascending: false });

    // Filtrar por estabelecimento conforme perfil
    const tipoUsuario = (authResult.usuario.tipo_usuario || '').toLowerCase();
    const isAdmin = tipoUsuario === 'admin' || tipoUsuario === 'administrador';
    if (!isAdmin) {
      const estabelecimentoUsuario = authResult.usuario.codigo_estabelecimento || authResult.usuario.codigo_do_estabelecimento;
      if (estabelecimentoUsuario && estabelecimentoUsuario !== 'undefined') {
        query = query.eq('codigo_do_estabelecimento', estabelecimentoUsuario);
      } else {
        return NextResponse.json(
          { success: false, message: 'Usuário não possui estabelecimento associado' },
          { status: 400 }
        );
      }
    } else if (estabelecimentoParam) {
      // Admin pode filtrar por qualquer estabelecimento enviado
      query = query.eq('codigo_do_estabelecimento', estabelecimentoParam);
    }

    // Filtrar por status se especificado
    if (status) {
      query = query.eq('status', status);
    }

    // Busca por texto
    if (search) {
      query = query.or(`numero_do_pedido.ilike.%${search}%,observacao.ilike.%${search}%`);
    }

    // Aplicar paginação
    query = query.range(offset, offset + limit - 1);

    const { data: pedidos, error, count } = await query;

    if (error) {
      console.error('Erro ao buscar pedidos:', error);
      return NextResponse.json(
        { success: false, message: 'Erro ao buscar pedidos' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: pedidos,
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit)
      }
    });

  } catch (error) {
    console.error('Erro interno:', error);
    return NextResponse.json(
      { success: false, message: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// POST - Criar novo pedido
export async function POST(request: NextRequest) {
  try {
    const authResult = await verificarAutenticacao(request);
    
    if (!authResult.isAuthenticated) {
      return NextResponse.json(
        { success: false, message: 'Usuário não autenticado' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      codigo_do_cliente,
      forma_de_pagamento,
      forma_de_entrega,
      valor_entrega,
      observacao,
      itens
    }: {
      codigo_do_cliente: string;
      forma_de_pagamento?: string;
      forma_de_entrega?: string;
      valor_entrega?: number;
      observacao?: string;
      itens: Array<{
        codigo_produto: string;
        quantidade: number;
        preco_unitario: number;
      }>;
    } = body;

    // Validações básicas
    if (!codigo_do_cliente || !itens || itens.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Cliente e itens são obrigatórios' },
        { status: 400 }
      );
    }

    // Gerar número do pedido único no formato 2025XXXX
    const anoAtual = new Date().getFullYear();
    const prefixoAno = anoAtual.toString();
    
    // Buscar o último pedido do ano atual
    const { data: ultimoPedido } = await supabase
      .from('pedidos')
      .select('numero_do_pedido')
      .eq('codigo_do_estabelecimento', authResult.usuario.codigo_estabelecimento || '')
      .like('numero_do_pedido', `${prefixoAno}%`)
      .order('numero_do_pedido', { ascending: false })
      .limit(1);

    let proximoNumero = 1;
    if (ultimoPedido && ultimoPedido.length > 0) {
      const ultimoNumero = ultimoPedido[0].numero_do_pedido;
      const sufixo = ultimoNumero.substring(4); // Remove os 4 primeiros dígitos (ano)
      proximoNumero = parseInt(sufixo) + 1;
    }

    // Gerar 4 dígitos aleatórios se for o primeiro pedido do ano
    if (proximoNumero === 1) {
      proximoNumero = Math.floor(Math.random() * 9000) + 1000; // Gera número entre 1000 e 9999
    }

    const numero_do_pedido = prefixoAno + proximoNumero.toString().padStart(4, '0');

    // Calcular o total do pedido
    const totalItens = itens.reduce((total, item) => total + (item.quantidade * item.preco_unitario), 0);
    const totalPedido = totalItens + (valor_entrega || 0);

    // Criar o pedido
    const pedidoData: PedidoData = {
      codigo_do_estabelecimento: authResult.usuario.codigo_estabelecimento || '',
      codigo_do_cliente,
      numero_do_pedido,
      status: 'pedido_confirmado', // Status inicial como "Pedido Confirmado"
      forma_de_pagamento,
      forma_de_entrega,
      valor_entrega: valor_entrega || 0,
      observacao,
      total_do_pedido: totalPedido
    };

    const { data: pedidoCriado, error: errorPedido } = await supabase
      .from('pedidos')
      .insert([pedidoData])
      .select()
      .single();

    if (errorPedido) {
      console.error('Erro ao criar pedido:', errorPedido);
      return NextResponse.json(
        { success: false, message: 'Erro ao criar pedido' },
        { status: 500 }
      );
    }

    // Criar os itens do pedido
    const itensData = itens.map(item => ({
      codigo_pedido: pedidoCriado.codigo,
      codigo_produto: item.codigo_produto,
      numero_do_pedido,
      quantidade: item.quantidade,
      preco_unitario: item.preco_unitario,
      subtotal: item.quantidade * item.preco_unitario
    }));

    const { error: errorItens } = await supabase
      .from('itens_pedido')
      .insert(itensData);

    if (errorItens) {
      console.error('Erro ao criar itens do pedido:', errorItens);
      // Reverter criação do pedido
      await supabase
        .from('pedidos')
        .delete()
        .eq('codigo', pedidoCriado.codigo);
      
      return NextResponse.json(
        { success: false, message: 'Erro ao criar itens do pedido' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Pedido criado com sucesso',
      data: pedidoCriado
    });

  } catch (error) {
    console.error('Erro interno:', error);
    return NextResponse.json(
      { success: false, message: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}