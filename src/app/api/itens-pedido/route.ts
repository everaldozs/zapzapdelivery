import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { verificarAutenticacao } from '@/lib/auth-utils';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Interface para o item do pedido
interface ItemPedidoData {
  codigo_pedido: string;
  codigo_produto: string;
  numero_do_pedido?: string;
  quantidade: number;
  preco_unitario: number;
}

// GET - Listar itens de um pedido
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
    const codigo_pedido = searchParams.get('codigo_pedido');

    if (!codigo_pedido) {
      return NextResponse.json(
        { success: false, message: 'Código do pedido é obrigatório' },
        { status: 400 }
      );
    }

    // Verificar se o pedido existe e se o usuário tem permissão para visualizá-lo
    const { data: pedido, error: errorPedido } = await supabase
      .from('pedidos')
      .select('codigo, codigo_do_estabelecimento')
      .eq('codigo', codigo_pedido)
      .single();

    if (errorPedido || !pedido) {
      return NextResponse.json(
        { success: false, message: 'Pedido não encontrado' },
        { status: 404 }
      );
    }

    // Verificar permissão (administrador ou estabelecimento do próprio pedido)
    const tipoUsuario = authResult.usuario.tipo_usuario;
    const codigoEstabUsuario = authResult.usuario.codigo_estabelecimento || authResult.usuario.codigo_do_estabelecimento;
    const isAdmin = tipoUsuario === 'admin' || tipoUsuario === 'administrador';
    const canViewPedido = isAdmin || pedido.codigo_do_estabelecimento === codigoEstabUsuario;
    
    if (!canViewPedido) {
      return NextResponse.json(
        { success: false, message: 'Sem permissão para visualizar itens deste pedido' },
        { status: 403 }
      );
    }

    const { data: itens, error } = await supabase
      .from('itens_pedido')
      .select(`
        *,
        produtos:codigo_produto (
          nome,
          descricao,
          preco
        )
      `)
      .eq('codigo_pedido', codigo_pedido)
      .order('data_criacao', { ascending: true });

    if (error) {
      console.error('Erro ao buscar itens do pedido:', error);
      return NextResponse.json(
        { success: false, message: 'Erro ao buscar itens do pedido' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: itens
    });

  } catch (error) {
    console.error('Erro interno:', error);
    return NextResponse.json(
      { success: false, message: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// POST - Adicionar item ao pedido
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
      codigo_pedido,
      codigo_produto,
      numero_do_pedido,
      quantidade,
      preco_unitario
    }: ItemPedidoData = body;

    // Validações básicas
    if (!codigo_pedido || !codigo_produto || !quantidade || !preco_unitario) {
      return NextResponse.json(
        { success: false, message: 'Todos os campos são obrigatórios' },
        { status: 400 }
      );
    }

    if (quantidade <= 0) {
      return NextResponse.json(
        { success: false, message: 'Quantidade deve ser maior que zero' },
        { status: 400 }
      );
    }

    if (preco_unitario <= 0) {
      return NextResponse.json(
        { success: false, message: 'Preço unitário deve ser maior que zero' },
        { status: 400 }
      );
    }

    // Verificar se o pedido existe e pertence ao estabelecimento do usuário
    const { data: pedido, error: errorPedido } = await supabase
      .from('pedidos')
      .select('codigo, codigo_do_estabelecimento')
      .eq('codigo', codigo_pedido)
      .single();

    if (errorPedido || !pedido) {
      return NextResponse.json(
        { success: false, message: 'Pedido não encontrado' },
        { status: 404 }
      );
    }

    // Verificar permissão (administrador ou estabelecimento do próprio pedido)
    const tipoUsuario = authResult.usuario.tipo_usuario;
    const codigoEstabUsuario = authResult.usuario.codigo_estabelecimento || authResult.usuario.codigo_do_estabelecimento;
    const isAdmin = tipoUsuario === 'admin' || tipoUsuario === 'administrador';
    const canModifyPedido = isAdmin || (tipoUsuario === 'estabelecimento' && pedido.codigo_do_estabelecimento === codigoEstabUsuario);
    if (!canModifyPedido) {
      return NextResponse.json(
        { success: false, message: 'Sem permissão para modificar este pedido' },
        { status: 403 }
      );
    }

    // Verificar se o produto existe
    const { data: produto, error: errorProduto } = await supabase
      .from('produtos')
      .select('codigo, nome, preco')
      .eq('codigo', codigo_produto)
      .single();

    if (errorProduto || !produto) {
      return NextResponse.json(
        { success: false, message: 'Produto não encontrado' },
        { status: 404 }
      );
    }

    // Criar o item do pedido
    const itemData = {
      codigo_pedido,
      codigo_produto,
      numero_do_pedido,
      quantidade,
      preco_unitario,
      subtotal: quantidade * preco_unitario
    };

    const { data: itemCriado, error: errorItem } = await supabase
      .from('itens_pedido')
      .insert([itemData])
      .select(`
        *,
        produtos:codigo_produto (
          nome,
          descricao,
          preco
        )
      `)
      .single();

    if (errorItem) {
      console.error('Erro ao criar item do pedido:', errorItem);
      return NextResponse.json(
        { success: false, message: 'Erro ao criar item do pedido' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Item adicionado ao pedido com sucesso',
      data: itemCriado
    });

  } catch (error) {
    console.error('Erro interno:', error);
    return NextResponse.json(
      { success: false, message: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// PUT - Atualizar item do pedido
export async function PUT(request: NextRequest) {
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
      codigo,
      quantidade,
      preco_unitario
    } = body;

    // Validações básicas
    if (!codigo || !quantidade || !preco_unitario) {
      return NextResponse.json(
        { success: false, message: 'Código, quantidade e preço são obrigatórios' },
        { status: 400 }
      );
    }

    if (quantidade <= 0) {
      return NextResponse.json(
        { success: false, message: 'Quantidade deve ser maior que zero' },
        { status: 400 }
      );
    }

    if (preco_unitario <= 0) {
      return NextResponse.json(
        { success: false, message: 'Preço unitário deve ser maior que zero' },
        { status: 400 }
      );
    }

    // Verificar se o item existe e obter dados do pedido
    const { data: item, error: errorItem } = await supabase
      .from('itens_pedido')
      .select(`
        *,
        pedidos:codigo_pedido (
          codigo_do_estabelecimento
        )
      `)
      .eq('codigo', codigo)
      .single();

    if (errorItem || !item) {
      return NextResponse.json(
        { success: false, message: 'Item não encontrado' },
        { status: 404 }
      );
    }

    // Verificar permissão (administrador ou estabelecimento do próprio pedido)
    const tipoUsuarioItemPut = authResult.usuario.tipo_usuario;
    const codigoEstabUsuarioItemPut = authResult.usuario.codigo_estabelecimento || authResult.usuario.codigo_do_estabelecimento;
    const isAdminItemPut = tipoUsuarioItemPut === 'admin' || tipoUsuarioItemPut === 'administrador';
    const canModifyItem = isAdminItemPut || (tipoUsuarioItemPut === 'estabelecimento' && item.pedidos.codigo_do_estabelecimento === codigoEstabUsuarioItemPut);
    if (!canModifyItem) {
      return NextResponse.json(
        { success: false, message: 'Sem permissão para modificar este item' },
        { status: 403 }
      );
    }

    // Atualizar o item
    const { data: itemAtualizado, error: errorUpdate } = await supabase
      .from('itens_pedido')
      .update({
        quantidade,
        preco_unitario,
        subtotal: quantidade * preco_unitario
      })
      .eq('codigo', codigo)
      .select(`
        *,
        produtos:codigo_produto (
          nome,
          descricao,
          preco
        )
      `)
      .single();

    if (errorUpdate) {
      console.error('Erro ao atualizar item do pedido:', errorUpdate);
      return NextResponse.json(
        { success: false, message: 'Erro ao atualizar item do pedido' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Item atualizado com sucesso',
      data: itemAtualizado
    });

  } catch (error) {
    console.error('Erro interno:', error);
    return NextResponse.json(
      { success: false, message: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// DELETE - Remover item do pedido
export async function DELETE(request: NextRequest) {
  try {
    const authResult = await verificarAutenticacao(request);
    
    if (!authResult.isAuthenticated) {
      return NextResponse.json(
        { success: false, message: 'Usuário não autenticado' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const codigo = searchParams.get('codigo');

    if (!codigo) {
      return NextResponse.json(
        { success: false, message: 'Código do item é obrigatório' },
        { status: 400 }
      );
    }

    // Verificar se o item existe e obter dados do pedido
    const { data: item, error: errorItem } = await supabase
      .from('itens_pedido')
      .select(`
        *,
        pedidos:codigo_pedido (
          codigo_do_estabelecimento
        )
      `)
      .eq('codigo', codigo)
      .single();

    if (errorItem || !item) {
      return NextResponse.json(
        { success: false, message: 'Item não encontrado' },
        { status: 404 }
      );
    }

    // Verificar permissão (administrador ou estabelecimento do próprio pedido)
    const tipoUsuarioItemDel = authResult.usuario.tipo_usuario;
    const codigoEstabUsuarioItemDel = authResult.usuario.codigo_estabelecimento || authResult.usuario.codigo_do_estabelecimento;
    const isAdminItemDel = tipoUsuarioItemDel === 'admin' || tipoUsuarioItemDel === 'administrador';
    const canDeleteItem = isAdminItemDel || (tipoUsuarioItemDel === 'estabelecimento' && item.pedidos.codigo_do_estabelecimento === codigoEstabUsuarioItemDel);
    if (!canDeleteItem) {
      return NextResponse.json(
        { success: false, message: 'Sem permissão para remover este item' },
        { status: 403 }
      );
    }

    // Remover o item
    const { error: errorDelete } = await supabase
      .from('itens_pedido')
      .delete()
      .eq('codigo', codigo);

    if (errorDelete) {
      console.error('Erro ao remover item do pedido:', errorDelete);
      return NextResponse.json(
        { success: false, message: 'Erro ao remover item do pedido' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Item removido com sucesso'
    });

  } catch (error) {
    console.error('Erro interno:', error);
    return NextResponse.json(
      { success: false, message: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}