import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import jwt from 'jsonwebtoken';

const jwtSecret = process.env.JWT_SECRET || 'your-secret-key';

// Função para verificar autenticação e obter dados do usuário
async function verificarAutenticacao(request: NextRequest) {
  try {
    let token: string | undefined;
    
    // Primeiro tentar obter do header Authorization
    const authHeader = request.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    } else {
      // Se não encontrou no header, tentar nos cookies
      token = request.cookies.get('auth-token')?.value;
    }
    
    console.log('=== DEBUG AUTENTICAÇÃO PRODUTOS ===');
    console.log('Token encontrado:', !!token);
    
    if (!token) {
      console.log('Erro: Token não encontrado nos cookies/headers');
      return { isAuthenticated: false, error: 'Token não encontrado' };
    }

    const decoded = jwt.verify(token, jwtSecret) as any;
    console.log('Token decodificado:', { userId: decoded.userId, email: decoded.email });
    
    // Buscar dados do usuário com join na tabela tipos_usuarios e estabelecimentos
    const { data: usuario, error } = await supabaseAdmin
      .from('usuarios')
      .select(`
        codigo,
        email,
        nome,
        sobrenome,
        codigo_estabelecimento,
        codigo_tipo_usuario,
        status,
        tipos_usuarios!inner (tipo),
        estabelecimentos(codigo, nome)
      `)
      .eq('codigo', decoded.userId)
      .single();

    console.log('Resultado da busca do usuário:', { usuario, error });
    console.log('Status do usuário:', usuario?.status);

    if (error || !usuario) {
      console.error('Erro ao verificar usuário na API produtos:', error);
      return { isAuthenticated: false, error: 'Usuário não encontrado' };
    }

    // Verificar se o usuário está ativo
    if (usuario.status !== 'ativo') {
      console.log('Usuário não está ativo:', usuario.status);
      return { isAuthenticated: false, error: 'Usuário inativo' };
    }

    console.log('Usuário autenticado com sucesso:', {
      codigo: usuario.codigo,
      email: usuario.email,
      tipo: usuario.tipos_usuarios?.tipo
    });

    return { 
      isAuthenticated: true, 
      usuario: {
        codigo: usuario.codigo,
        email: usuario.email,
        nome: usuario.nome,
        sobrenome: usuario.sobrenome,
        codigo_estabelecimento: usuario.codigo_estabelecimento,
        tipo_usuario: usuario.tipos_usuarios?.tipo,
        estabelecimento: usuario.estabelecimentos
      }
    };
  } catch (error) {
    console.error('Erro na verificação de autenticação:', error);
    return { isAuthenticated: false, error: 'Token inválido' };
  }
}

// POST - Criar novo produto
export async function POST(request: NextRequest) {
  try {
    console.log('=== CRIANDO NOVO PRODUTO ===');
    
    // Verificar autenticação
    const { isAuthenticated, usuario: usuarioLogado, error: authError } = await verificarAutenticacao(request);
    
    if (!isAuthenticated) {
      console.log('Erro de autenticação:', authError);
      return NextResponse.json({
        success: false,
        message: authError || 'Acesso negado'
      }, { status: 401 });
    }

    console.log('Usuário autenticado:', usuarioLogado);

    const body = await request.json();
    console.log('Dados recebidos:', body);
    
    const { 
      nome_do_produto, 
      descricao, 
      preco, 
      estoque, 
      estoque_minimo, 
      categoria, 
      ativo = true, 
      url_da_imagem,
      codigo_estabelecimento 
    } = body;

    // Validações básicas
    if (!nome_do_produto || nome_do_produto.trim() === '') {
      return NextResponse.json({
        success: false,
        message: 'Nome do produto é obrigatório'
      }, { status: 400 });
    }

    if (!preco || preco <= 0) {
      return NextResponse.json({
        success: false,
        message: 'Preço deve ser maior que zero'
      }, { status: 400 });
    }

    if (estoque === undefined || estoque === null || estoque < 0) {
      return NextResponse.json({
        success: false,
        message: 'Estoque deve ser um número válido maior ou igual a zero'
      }, { status: 400 });
    }

    if (estoque_minimo === undefined || estoque_minimo === null || estoque_minimo < 0) {
      return NextResponse.json({
        success: false,
        message: 'Estoque mínimo deve ser um número válido maior ou igual a zero'
      }, { status: 400 });
    }

    // Determinar o código do estabelecimento
    let codigoEstabelecimento = codigo_estabelecimento;
    
    // Se não foi fornecido, usar o do usuário logado
    if (!codigoEstabelecimento && usuarioLogado.codigo_estabelecimento) {
      codigoEstabelecimento = usuarioLogado.codigo_estabelecimento;
    }

    // Verificar se o usuário tem permissão para criar produtos neste estabelecimento
    if (usuarioLogado.tipo_usuario !== 'administrador') {
      if (!usuarioLogado.codigo_estabelecimento) {
        return NextResponse.json({
          success: false,
          message: 'Usuário não está associado a um estabelecimento'
        }, { status: 403 });
      }
      
      if (codigoEstabelecimento !== usuarioLogado.codigo_estabelecimento) {
        return NextResponse.json({
          success: false,
          message: 'Você não tem permissão para criar produtos neste estabelecimento'
        }, { status: 403 });
      }
    }

    if (!codigoEstabelecimento) {
      return NextResponse.json({
        success: false,
        message: 'Código do estabelecimento é obrigatório'
      }, { status: 400 });
    }

    // Verificar se já existe um produto com o mesmo nome no estabelecimento
    const { data: produtoExistente, error: errorVerificacao } = await supabaseAdmin
      .from('produtos')
      .select('codigo')
      .eq('nome_do_produto', nome_do_produto.trim())
      .eq('codigo_estabelecimento', codigoEstabelecimento);

    if (errorVerificacao) {
      console.error('Erro ao verificar produto existente:', errorVerificacao);
      return NextResponse.json({
        success: false,
        message: 'Erro interno do servidor'
      }, { status: 500 });
    }

    if (produtoExistente && produtoExistente.length > 0) {
      return NextResponse.json({
        success: false,
        message: 'Já existe um produto com este nome neste estabelecimento'
      }, { status: 409 });
    }

    // Preparar dados para inserção
    const dadosProduto = {
      nome_do_produto: nome_do_produto.trim(),
      descricao: descricao?.trim() || null,
      preco: parseFloat(preco),
      estoque: parseInt(estoque),
      estoque_minimo: parseInt(estoque_minimo),
      categoria: categoria?.trim() || null,
      ativo: Boolean(ativo),
      url_da_imagem: url_da_imagem?.trim() || null,
      codigo_estabelecimento: codigoEstabelecimento
    };

    console.log('Dados do produto para inserção:', dadosProduto);

    // Inserir produto no banco
    const { data: novoProduto, error: errorInsercao } = await supabaseAdmin
      .from('produtos')
      .insert([dadosProduto])
      .select(`
        codigo,
        nome_do_produto,
        descricao,
        preco,
        estoque,
        estoque_minimo,
        categoria,
        ativo,
        url_da_imagem,
        data_criacao,
        data_ultima_alteracao,
        estabelecimentos (
          codigo,
          nome
        )
      `)
      .single();

    if (errorInsercao) {
      console.error('Erro ao inserir produto:', errorInsercao);
      return NextResponse.json({
        success: false,
        message: 'Erro ao criar produto'
      }, { status: 500 });
    }

    console.log('Produto criado com sucesso:', novoProduto);

    return NextResponse.json({
      success: true,
      message: 'Produto criado com sucesso',
      data: novoProduto
    }, { status: 201 });

  } catch (error) {
    console.error('Erro interno na API de produtos:', error);
    return NextResponse.json({
      success: false,
      message: 'Erro interno do servidor'
    }, { status: 500 });
  }
}

// GET - Listar produtos
export async function GET(request: NextRequest) {
  try {
    console.log('=== LISTANDO PRODUTOS ===');
    
    // Verificar autenticação
    const { isAuthenticated, usuario: usuarioLogado, error: authError } = await verificarAutenticacao(request);
    
    if (!isAuthenticated) {
      console.log('Erro de autenticação:', authError);
      return NextResponse.json({
        success: false,
        message: authError || 'Acesso negado'
      }, { status: 401 });
    }

    console.log('Usuário autenticado:', usuarioLogado);
    
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const categoria = searchParams.get('categoria') || '';
    const ativo = searchParams.get('ativo');
    
    const offset = (page - 1) * limit;

    console.log('Parâmetros de busca:', { page, limit, search, categoria, ativo, offset });

    // Construir query base
    let query = supabaseAdmin
      .from('produtos')
      .select(`
        codigo,
        nome_do_produto,
        descricao,
        preco,
        estoque,
        estoque_minimo,
        categoria,
        ativo,
        url_da_imagem,
        data_criacao,
        data_ultima_alteracao,
        estabelecimentos (
          codigo,
          nome
        )
      `, { count: 'exact' });

    // Filtrar por estabelecimento se o usuário não for administrador
    if (usuarioLogado.tipo_usuario !== 'admin' && usuarioLogado.codigo_estabelecimento) {
      console.log('Filtrando por estabelecimento:', usuarioLogado.codigo_estabelecimento);
      query = query.eq('codigo_estabelecimento', usuarioLogado.codigo_estabelecimento);
    }

    // Aplicar filtros de busca
    if (search) {
      query = query.or(`nome_do_produto.ilike.%${search}%,descricao.ilike.%${search}%,categoria.ilike.%${search}%`);
    }

    if (categoria) {
      query = query.eq('categoria', categoria);
    }

    if (ativo !== null && ativo !== undefined && ativo !== '') {
      query = query.eq('ativo', ativo === 'true');
    }

    // Aplicar paginação e ordenação
    query = query
      .order('data_ultima_alteracao', { ascending: false })
      .order('data_criacao', { ascending: false })
      .range(offset, offset + limit - 1);

    const { data: produtos, error, count } = await query;

    console.log('Resultado da consulta:', { 
      produtos: produtos?.length, 
      error, 
      count,
      totalPaginas: Math.ceil((count || 0) / limit)
    });

    if (error) {
      console.error('Erro ao buscar produtos:', error);
      return NextResponse.json({
        success: false,
        message: 'Erro ao buscar produtos'
      }, { status: 500 });
    }

    // Se não houver dados, retornar array vazio
    if (!produtos || produtos.length === 0) {
      console.log('Nenhum produto encontrado no banco');
      return NextResponse.json({
        success: true,
        data: [],
        pagination: {
          page,
          limit,
          total: 0,
          totalPages: 0
        }
      });
    }

    console.log(`Encontrados ${produtos.length} produtos`);
    
    return NextResponse.json({
      success: true,
      data: produtos,
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit)
      }
    });
  } catch (error) {
    console.error('Erro interno na API de produtos:', error);
    return NextResponse.json({
      success: false,
      message: 'Erro interno do servidor'
    }, { status: 500 });
  }
}