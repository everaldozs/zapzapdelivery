import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import jwt from 'jsonwebtoken';

const jwtSecret = process.env.JWT_SECRET || 'your-secret-key';

// Função para verificar autenticação e obter dados do usuário
async function verificarAutenticacao(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    
    if (!token) {
      return { isAuthenticated: false, error: 'Token não encontrado' };
    }

    const decoded = jwt.verify(token, jwtSecret) as any;
    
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
        tipos_usuarios!inner(tipo),
        estabelecimentos(codigo, nome)
      `)
      .eq('codigo', decoded.userId)
      .eq('status', 'ativo')
      .single();

    if (error || !usuario) {
      console.error('Erro ao verificar usuário na API categorias:', error);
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

// GET - Buscar categoria específica
export async function GET(
  request: NextRequest,
  { params }: { params: { codigo: string } }
) {
  try {
    const codigo = params.codigo;
    
    console.log('=== BUSCANDO CATEGORIA ESPECÍFICA ===');
    console.log('Código da categoria:', codigo);

    // Verificar autenticação
    const { isAuthenticated, usuario: usuarioLogado, error: authError } = await verificarAutenticacao(request);
    
    if (!isAuthenticated) {
      console.log('Erro de autenticação:', authError);
      return NextResponse.json({
        success: false,
        message: authError || 'Acesso negado'
      }, { status: 401 });
    }

    // Validação básica do código
    if (!codigo || codigo.trim() === '') {
      return NextResponse.json({
        success: false,
        message: 'Código da categoria é obrigatório'
      }, { status: 400 });
    }

    // Buscar a categoria
    let query = supabase
      .from('categorias')
      .select(`
        codigo,
        nome,
        descricao,
        ativa,
        codigo_estabelecimento,
        data_criacao,
        data_ultima_alteracao,
        estabelecimentos (
          codigo,
          nome
        )
      `)
      .eq('codigo', codigo);

    // Filtrar por estabelecimento se o usuário não for administrador
    if (usuarioLogado.tipo_usuario !== 'admin' && usuarioLogado.codigo_estabelecimento) {
      query = query.eq('codigo_estabelecimento', usuarioLogado.codigo_estabelecimento);
    }

    const { data: categoria, error } = await query.single();

    if (error) {
      console.error('Erro ao buscar categoria:', error);
      if (error.code === 'PGRST116') {
        return NextResponse.json({
          success: false,
          message: 'Categoria não encontrada'
        }, { status: 404 });
      }
      return NextResponse.json({
        success: false,
        message: 'Erro ao buscar categoria'
      }, { status: 500 });
    }

    console.log('Categoria encontrada:', categoria);

    return NextResponse.json({
      success: true,
      data: categoria
    });

  } catch (error) {
    console.error('Erro na API de categoria (GET):', error);
    return NextResponse.json({
      success: false,
      message: 'Erro interno do servidor'
    }, { status: 500 });
  }
}

// PUT - Atualizar categoria
export async function PUT(
  request: NextRequest,
  { params }: { params: { codigo: string } }
) {
  try {
    const codigo = params.codigo;
    
    console.log('=== ATUALIZANDO CATEGORIA ===');
    console.log('Código da categoria:', codigo);

    // Verificar autenticação
    const { isAuthenticated, usuario: usuarioLogado, error: authError } = await verificarAutenticacao(request);
    
    if (!isAuthenticated) {
      console.log('Erro de autenticação:', authError);
      return NextResponse.json({
        success: false,
        message: authError || 'Acesso negado'
      }, { status: 401 });
    }

    // Validação básica do código
    if (!codigo || codigo.trim() === '') {
      return NextResponse.json({
        success: false,
        message: 'Código da categoria é obrigatório'
      }, { status: 400 });
    }

    const body = await request.json();
    console.log('Dados recebidos:', body);
    
    const { nome, descricao, ativo } = body;

    // Validação de campos obrigatórios
    if (!nome || nome.trim() === '') {
      return NextResponse.json({
        success: false,
        message: 'Nome da categoria é obrigatório'
      }, { status: 400 });
    }

    // Verificar se a categoria existe e pertence ao estabelecimento do usuário
    let queryVerificacao = supabase
      .from('categorias')
      .select('codigo, codigo_estabelecimento')
      .eq('codigo', codigo);

    // Filtrar por estabelecimento se o usuário não for administrador
    if (usuarioLogado.tipo_usuario !== 'admin' && usuarioLogado.codigo_estabelecimento) {
      queryVerificacao = queryVerificacao.eq('codigo_estabelecimento', usuarioLogado.codigo_estabelecimento);
    }

    const { data: categoriaExistente, error: errorVerificacao } = await queryVerificacao.single();

    if (errorVerificacao) {
      console.error('Erro ao verificar categoria:', errorVerificacao);
      if (errorVerificacao.code === 'PGRST116') {
        return NextResponse.json({
          success: false,
          message: 'Categoria não encontrada'
        }, { status: 404 });
      }
      return NextResponse.json({
        success: false,
        message: 'Erro ao verificar categoria'
      }, { status: 500 });
    }

    // Verificar se já existe outra categoria com o mesmo nome no estabelecimento
    const { data: nomeExistente, error: errorNome } = await supabaseAdmin
      .from('categorias')
      .select('codigo')
      .eq('nome', nome.trim())
      .eq('codigo_estabelecimento', categoriaExistente.codigo_estabelecimento)
      .neq('codigo', codigo);

    if (errorNome && errorNome.code !== 'PGRST116') {
      console.error('Erro ao verificar nome da categoria:', errorNome);
      return NextResponse.json({
        success: false,
        message: 'Erro interno do servidor'
      }, { status: 500 });
    }

    if (nomeExistente && nomeExistente.length > 0) {
      return NextResponse.json({
        success: false,
        message: 'Já existe uma categoria com este nome neste estabelecimento'
      }, { status: 400 });
    }

    // Preparar dados para atualização
    const dadosAtualizacao = {
      nome: nome.trim(),
      descricao: descricao ? descricao.trim() : null,
      ativa: ativo !== undefined ? ativo : true,
      data_ultima_alteracao: new Date().toISOString()
    };

    console.log('Atualizando categoria:', dadosAtualizacao);

    // Atualizar a categoria
    const { data, error } = await supabaseAdmin
      .from('categorias')
      .update(dadosAtualizacao)
      .eq('codigo', codigo)
      .select()
      .single();

    if (error) {
      console.error('Erro ao atualizar categoria:', error);
      return NextResponse.json({
        success: false,
        message: 'Erro ao atualizar categoria',
        error: error.message
      }, { status: 500 });
    }

    console.log('Categoria atualizada com sucesso:', data);

    return NextResponse.json({
      success: true,
      message: 'Categoria atualizada com sucesso',
      data
    });

  } catch (error) {
    console.error('Erro na API de categoria (PUT):', error);
    return NextResponse.json({
      success: false,
      message: 'Erro interno do servidor'
    }, { status: 500 });
  }
}

// DELETE - Excluir categoria
export async function DELETE(
  request: NextRequest,
  { params }: { params: { codigo: string } }
) {
  try {
    const codigo = params.codigo;
    
    console.log('=== EXCLUINDO CATEGORIA ===');
    console.log('Código da categoria:', codigo);

    // Verificar autenticação
    const { isAuthenticated, usuario: usuarioLogado, error: authError } = await verificarAutenticacao(request);
    
    if (!isAuthenticated) {
      console.log('Erro de autenticação:', authError);
      return NextResponse.json({
        success: false,
        message: authError || 'Acesso negado'
      }, { status: 401 });
    }

    // Validação básica do código
    if (!codigo || codigo.trim() === '') {
      return NextResponse.json({
        success: false,
        message: 'Código da categoria é obrigatório'
      }, { status: 400 });
    }

    // Verificar se a categoria existe e pertence ao estabelecimento do usuário
    let queryVerificacao = supabaseAdmin
      .from('categorias')
      .select('codigo, nome, codigo_estabelecimento')
      .eq('codigo', codigo);

    // Filtrar por estabelecimento se o usuário não for administrador
    if (usuarioLogado.tipo_usuario !== 'admin' && usuarioLogado.codigo_estabelecimento) {
      queryVerificacao = queryVerificacao.eq('codigo_estabelecimento', usuarioLogado.codigo_estabelecimento);
    }

    const { data: categoriaExistente, error: errorVerificacao } = await queryVerificacao.single();

    if (errorVerificacao) {
      console.error('Erro ao verificar categoria:', errorVerificacao);
      if (errorVerificacao.code === 'PGRST116') {
        return NextResponse.json({
          success: false,
          message: 'Categoria não encontrada'
        }, { status: 404 });
      }
      return NextResponse.json({
        success: false,
        message: 'Erro ao verificar categoria'
      }, { status: 500 });
    }

    console.log('Categoria encontrada para exclusão:', categoriaExistente.nome);

    // TODO: Verificar se existem produtos associados a esta categoria
    // Por enquanto, vamos permitir a exclusão direta
    
    // Excluir a categoria
    const { error } = await supabaseAdmin
      .from('categorias')
      .delete()
      .eq('codigo', codigo);

    if (error) {
      console.error('Erro ao excluir categoria:', error);
      return NextResponse.json({
        success: false,
        message: 'Erro ao excluir categoria',
        error: error.message
      }, { status: 500 });
    }

    console.log('Categoria excluída com sucesso');

    return NextResponse.json({
      success: true,
      message: 'Categoria excluída com sucesso'
    });

  } catch (error) {
    console.error('Erro na API de categoria (DELETE):', error);
    
    // Log mais detalhado do erro
    if (error instanceof Error) {
      console.error('Mensagem do erro:', error.message);
      console.error('Stack trace:', error.stack);
    }
    
    return NextResponse.json({
      success: false,
      message: 'Erro interno do servidor',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}