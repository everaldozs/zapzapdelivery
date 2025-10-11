import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const jwtSecret = process.env.JWT_SECRET!;

// Cliente com service role key para contornar RLS
const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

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
    
    if (!token) {
      return { isAuthenticated: false, error: 'Token não encontrado' };
    }

    const decoded = jwt.verify(token, jwtSecret) as any;
    
    // Buscar dados do usuário com join na tabela tipos_usuarios e estabelecimentos
    const { data: usuario, error } = await supabase
      .from('usuarios')
      .select(`
        codigo,
        email,
        nome,
        sobrenome,
        codigo_estabelecimento,
        codigo_tipo_usuario,
        tipos_usuarios!inner(tipo),
        estabelecimentos(codigo, nome)
      `)
      .eq('codigo', decoded.userId)
      .eq('status', 'ativo')
      .single();

    if (error || !usuario) {
      console.error('Erro ao verificar usuário na API usuarios:', error);
      return { isAuthenticated: false, error: 'Usuário não encontrado' };
    }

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

export async function POST(request: NextRequest) {
  try {
    console.log('=== DEBUG CADASTRO USUÁRIO API ===');
    
    const body = await request.json();
    console.log('Dados recebidos:', body);

    const {
      nome,
      sobrenome,
      email,
      whatsapp,
      senha,
      codigo_tipo_usuario,
      codigo_estabelecimento,
      status = 'ativo'
    } = body;

    // Validações básicas
    if (!nome || !email || !senha || !codigo_tipo_usuario) {
      console.log('Campos obrigatórios faltando');
      return NextResponse.json({
        success: false,
        message: 'Nome, email, senha e tipo de usuário são obrigatórios'
      }, { status: 400 });
    }

    // Validar formato do email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.log('Email inválido:', email);
      return NextResponse.json({
        success: false,
        message: 'Formato de email inválido'
      }, { status: 400 });
    }

    // Verificar se o email já existe
    console.log('Verificando se email já existe:', email);
    const { data: usuarioExistente, error: errorVerificacao } = await supabase
      .from('usuarios')
      .select('email')
      .eq('email', email)
      .single();

    if (errorVerificacao && errorVerificacao.code !== 'PGRST116') {
      console.error('Erro ao verificar email existente:', errorVerificacao);
      return NextResponse.json({
        success: false,
        message: 'Erro interno do servidor'
      }, { status: 500 });
    }

    if (usuarioExistente) {
      console.log('Email já cadastrado:', email);
      return NextResponse.json({
        success: false,
        message: 'Este email já está cadastrado'
      }, { status: 400 });
    }

    // Verificar se o tipo de usuário existe
    console.log('Verificando tipo de usuário:', codigo_tipo_usuario);
    const { data: tipoUsuario, error: errorTipo } = await supabase
      .from('tipos_usuarios')
      .select('codigo')
      .eq('codigo', codigo_tipo_usuario)
      .single();

    if (errorTipo || !tipoUsuario) {
      console.log('Tipo de usuário não encontrado:', codigo_tipo_usuario);
      return NextResponse.json({
        success: false,
        message: 'Tipo de usuário inválido'
      }, { status: 400 });
    }

    // Verificar estabelecimento se fornecido
    if (codigo_estabelecimento) {
      console.log('Verificando estabelecimento:', codigo_estabelecimento);
      const { data: estabelecimento, error: errorEstabelecimento } = await supabase
        .from('estabelecimentos')
        .select('codigo')
        .eq('codigo', codigo_estabelecimento)
        .single();

      if (errorEstabelecimento || !estabelecimento) {
        console.log('Estabelecimento não encontrado:', codigo_estabelecimento);
        return NextResponse.json({
          success: false,
          message: 'Estabelecimento inválido'
        }, { status: 400 });
      }
    }

    // Primeiro, criar usuário no Supabase Auth
    console.log('Criando usuário no Supabase Auth');
    const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
      email: email.toLowerCase().trim(),
      password: senha,
      email_confirm: true,
      user_metadata: {
        nome: nome.trim(),
        sobrenome: sobrenome?.trim() || null
      }
    });

    if (authError || !authUser.user) {
      console.error('Erro ao criar usuário no Supabase Auth:', authError);
      
      // Verificar se é erro de email já existente
      if (authError?.message?.includes('already been registered') || authError?.code === 'email_exists') {
        return NextResponse.json({
          success: false,
          error: 'Este email já está cadastrado no sistema'
        }, { status: 400 });
      }
      
      return NextResponse.json({
        success: false,
        error: 'Erro ao criar conta de autenticação'
      }, { status: 500 });
    }

    console.log('Usuário criado no Supabase Auth:', authUser.user.id);

    // Hash da senha para armazenar na tabela usuarios
    console.log('Gerando hash da senha');
    const saltRounds = 12;
    const senhaHash = await bcrypt.hash(senha, saltRounds);
    console.log('Hash da senha gerado com sucesso');

    // Preparar dados para inserção na tabela usuarios
    const dadosUsuario = {
      auth_user_id: authUser.user.id, // ID do usuário do Supabase Auth
      nome: nome.trim(),
      sobrenome: sobrenome?.trim() || null,
      email: email.toLowerCase().trim(),
      whatsapp: whatsapp?.trim() || null,
      senha_hash: senhaHash,
      codigo_tipo_usuario,
      codigo_estabelecimento: codigo_estabelecimento || null,
      status
    };

    console.log('Inserindo usuário no banco de dados');
    console.log('Dados para inserção:', { ...dadosUsuario, senha_hash: '[HASH]' });

    // Inserir usuário na tabela usuarios
    const { data: novoUsuario, error: errorInsercao } = await supabase
      .from('usuarios')
      .insert([dadosUsuario])
      .select(`
        codigo,
        nome,
        sobrenome,
        email,
        whatsapp,
        status,
        data_criacao,
        auth_user_id,
        tipos_usuarios (
          codigo,
          tipo
        ),
        estabelecimentos (
          codigo,
          nome
        )
      `)
      .single();

    if (errorInsercao) {
      console.error('Erro ao inserir usuário:', errorInsercao);
      
      // Se houve erro na inserção, remover o usuário do Supabase Auth
      try {
        await supabase.auth.admin.deleteUser(authUser.user.id);
        console.log('Usuário removido do Supabase Auth devido ao erro na inserção');
      } catch (cleanupError) {
        console.error('Erro ao limpar usuário do Supabase Auth:', cleanupError);
      }
      
      // Tratar erros específicos
      if (errorInsercao.code === '23505') {
        return NextResponse.json({
          success: false,
          message: 'Este email já está cadastrado'
        }, { status: 400 });
      }

      return NextResponse.json({
        success: false,
        message: 'Erro ao cadastrar usuário'
      }, { status: 500 });
    }

    console.log('Usuário cadastrado com sucesso:', novoUsuario.codigo);

    return NextResponse.json({
      success: true,
      message: 'Usuário cadastrado com sucesso',
      usuario: novoUsuario
    }, { status: 201 });

  } catch (error) {
    console.error('=== ERRO COMPLETO NO CADASTRO ===');
    console.error('Erro:', error);
    console.error('Stack trace:', error instanceof Error ? error.stack : 'N/A');

    return NextResponse.json({
      success: false,
      message: 'Erro interno do servidor'
    }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    console.log('=== DEBUG LISTAGEM USUÁRIOS API ===');
    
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

    // Usar service role key para contornar RLS
    let query = supabase
      .from('usuarios')
      .select(`
        codigo,
        nome,
        sobrenome,
        email,
        whatsapp,
        status,
        data_criacao,
        data_ultima_alteracao,
        tipos_usuarios (
          codigo,
          tipo
        ),
        estabelecimentos (
          codigo,
          nome
        )
      `, { count: 'exact' });

    // Filtrar usuários por estabelecimento baseado no usuário logado
    console.log('Tipo de usuário logado:', usuarioLogado.tipo_usuario);
    console.log('Código do estabelecimento do usuário logado:', usuarioLogado.codigo_estabelecimento);
    
    // Administradores globais (tipo 'administrador') podem ver todos os usuários
    if (usuarioLogado.tipo_usuario === 'administrador') {
      console.log('Usuário é administrador global - mostrando todos os usuários');
    } else {
      // Outros tipos de usuário só veem usuários do mesmo estabelecimento
      if (usuarioLogado.codigo_estabelecimento) {
        console.log('Filtrando usuários por estabelecimento:', usuarioLogado.codigo_estabelecimento);
        query = query.eq('codigo_estabelecimento', usuarioLogado.codigo_estabelecimento);
      } else {
        console.log('Usuário não possui estabelecimento associado - retornando lista vazia');
        // Se o usuário não tem estabelecimento, não deve ver nenhum usuário
        query = query.eq('codigo', -1); // Filtro que não retorna nenhum resultado
      }
    }

    // Aplicar filtro de busca se fornecido
    if (search) {
      query = query.or(`nome.ilike.%${search}%,sobrenome.ilike.%${search}%,email.ilike.%${search}%`);
    }

    // Aplicar paginação e ordenação
    const { data: usuarios, error, count } = await query
      .order('data_criacao', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error('Erro ao buscar usuários:', error);
      return NextResponse.json({
        success: false,
        message: 'Erro ao buscar usuários'
      }, { status: 500 });
    }

    console.log(`Encontrados ${usuarios?.length || 0} usuários de ${count || 0} total`);

    return NextResponse.json({
      success: true,
      usuarios: usuarios || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit)
      }
    });

  } catch (error) {
    console.error('=== ERRO COMPLETO NA LISTAGEM ===');
    console.error('Erro:', error);
    console.error('Stack trace:', error instanceof Error ? error.stack : 'N/A');

    return NextResponse.json({
      success: false,
      message: 'Erro interno do servidor'
    }, { status: 500 });
  }
}