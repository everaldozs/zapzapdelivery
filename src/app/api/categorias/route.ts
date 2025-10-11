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
    
    console.log('=== DEBUG AUTENTICAÇÃO CATEGORIAS ===');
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
      console.error('Erro ao verificar usuário na API categorias:', error);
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

// POST - Criar nova categoria
export async function POST(request: NextRequest) {
  try {
    console.log('=== CRIANDO NOVA CATEGORIA ===');
    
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
    
    const { nome, descricao, ativo = true } = body;

    // Validação de campos obrigatórios
    if (!nome || nome.trim() === '') {
      return NextResponse.json({
        success: false,
        message: 'Nome da categoria é obrigatório'
      }, { status: 400 });
    }

    // Verificar se o usuário tem estabelecimento associado
    if (!usuarioLogado.codigo_estabelecimento) {
      return NextResponse.json({
        success: false,
        message: 'Usuário deve estar associado a um estabelecimento para criar categorias'
      }, { status: 400 });
    }

    // Verificar se já existe uma categoria com o mesmo nome no estabelecimento
    const { data: categoriaExistente, error: errorVerificacao } = await supabaseAdmin
      .from('categorias')
      .select('codigo')
      .eq('nome', nome.trim())
      .eq('codigo_estabelecimento', usuarioLogado.codigo_estabelecimento)
      .single();

    if (errorVerificacao && errorVerificacao.code !== 'PGRST116') {
      console.error('Erro ao verificar categoria existente:', errorVerificacao);
      return NextResponse.json({
        success: false,
        message: 'Erro interno do servidor'
      }, { status: 500 });
    }

    if (categoriaExistente) {
      return NextResponse.json({
        success: false,
        message: 'Já existe uma categoria com este nome neste estabelecimento'
      }, { status: 400 });
    }

    // Criar a categoria
    const dadosCategoria = {
      nome: nome.trim(),
      descricao: descricao ? descricao.trim() : null,
      ativa: ativo,
      codigo_estabelecimento: usuarioLogado.codigo_estabelecimento,
      data_criacao: new Date().toISOString(),
      data_ultima_alteracao: new Date().toISOString()
    };

    console.log('Inserindo categoria:', dadosCategoria);

    const { data, error } = await supabaseAdmin
      .from('categorias')
      .insert(dadosCategoria)
      .select()
      .single();

    if (error) {
      console.error('Erro ao inserir categoria:', error);
      return NextResponse.json({
        success: false,
        message: 'Erro ao cadastrar categoria',
        error: error.message
      }, { status: 500 });
    }

    console.log('Categoria criada com sucesso:', data);

    return NextResponse.json({
      success: true,
      message: 'Categoria cadastrada com sucesso',
      data
    });

  } catch (error) {
    console.error('Erro na API de categorias (POST):', error);
    return NextResponse.json({
      success: false,
      message: 'Erro interno do servidor'
    }, { status: 500 });
  }
}

// GET - Listar categorias
export async function GET(request: NextRequest) {
  try {
    console.log('=== LISTANDO CATEGORIAS ===');
    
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
    
    const offset = (page - 1) * limit;

    console.log('Parâmetros de busca:', { page, limit, search, offset });

    // Construir query base
    let query = supabaseAdmin
      .from('categorias')
      .select(`
        codigo,
        nome,
        descricao,
        ativa,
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

    // Aplicar filtro de busca se fornecido
    if (search) {
      console.log('Aplicando filtro de busca:', search);
      query = query.or(`nome.ilike.%${search}%,descricao.ilike.%${search}%`);
    }

    // Aplicar paginação e ordenação
    query = query
      .order('data_criacao', { ascending: false })
      .range(offset, offset + limit - 1);

    console.log('Executando query de categorias...');
    const { data: categorias, error, count } = await query;

    if (error) {
      console.error('Erro ao buscar categorias:', error);
      return NextResponse.json({
        success: false,
        message: 'Erro ao buscar categorias',
        error: error.message
      }, { status: 500 });
    }

    console.log(`Encontradas ${categorias?.length || 0} categorias de ${count || 0} total`);

    const totalPages = Math.ceil((count || 0) / limit);

    return NextResponse.json({
      success: true,
      data: categorias || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Erro na API de categorias (GET):', error);
    return NextResponse.json({
      success: false,
      message: 'Erro interno do servidor'
    }, { status: 500 });
  }
}