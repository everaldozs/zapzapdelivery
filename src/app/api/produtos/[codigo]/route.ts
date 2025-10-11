import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import jwt from 'jsonwebtoken';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const jwtSecret = process.env.JWT_SECRET || 'your-secret-key';

// Cliente com service role key para contornar RLS
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function verificarAutenticacao(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    
    console.log('=== DEBUG AUTENTICAÇÃO PRODUTOS ===');
    console.log('Token encontrado:', !!token);
    
    if (!token) {
      console.log('Erro: Token não encontrado nos cookies');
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

    // Retornar dados do usuário com tipo de usuário
    const usuarioCompleto = {
      ...usuario,
      tipo_usuario: usuario.tipos_usuarios?.tipo,
      estabelecimento: usuario.estabelecimentos
    };

    console.log('Usuário autenticado com sucesso:', usuarioCompleto);
    return { isAuthenticated: true, usuario: usuarioCompleto };

  } catch (error) {
    console.error('Erro na verificação de autenticação:', error);
    return { isAuthenticated: false, error: 'Token inválido' };
  }
}

// PUT - Atualizar produto específico
export async function PUT(
  request: NextRequest,
  { params }: { params: { codigo: string } }
) {
  try {
    // Verificar autenticação
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '') || 
                  request.cookies.get('auth-token')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Token de acesso não fornecido' }, { status: 401 });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    } catch (error) {
      console.error('Erro ao verificar token JWT:', error);
      return NextResponse.json({ error: 'Token inválido' }, { status: 401 });
    }
    
    const userId = decoded.userId;

    // Buscar dados do usuário logado
    const { data: usuarioLogado, error: errorUsuario } = await supabaseAdmin
      .from('usuarios')
      .select(`
        codigo,
        codigo_estabelecimento,
        tipos_usuarios!inner (tipo)
      `)
      .eq('codigo', userId)
      .single();

    if (errorUsuario || !usuarioLogado) {
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 401 });
    }

    // Extrair e validar o código do produto
    const codigo = params.codigo;
    
    if (!codigo || codigo.trim() === '') {
      return NextResponse.json({ error: 'Código do produto é obrigatório' }, { status: 400 });
    }

    const body = await request.json();
    console.log('Dados recebidos para atualização:', body);
    
    const { 
      nome_do_produto, 
      descricao, 
      preco, 
      estoque, 
      estoque_minimo, 
      categoria, 
      ativo = true, 
      url_da_imagem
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

    // Verificar se o produto existe e se o usuário tem permissão para editá-lo
    const { data: produtoExistente, error: errorVerificacao } = await supabaseAdmin
      .from('produtos')
      .select('codigo, codigo_estabelecimento')
      .eq('codigo', codigo)
      .single();

    if (errorVerificacao || !produtoExistente) {
      console.error('Erro ao verificar produto existente:', errorVerificacao);
      return NextResponse.json({
        success: false,
        message: 'Produto não encontrado'
      }, { status: 404 });
    }

    // Verificar permissão (usuário deve ser do mesmo estabelecimento ou administrador)
    if (usuarioLogado.tipos_usuarios.tipo !== 'administrador' && 
        usuarioLogado.codigo_estabelecimento !== produtoExistente.codigo_estabelecimento) {
      return NextResponse.json({
        success: false,
        message: 'Você não tem permissão para editar este produto'
      }, { status: 403 });
    }

    // Verificar se já existe outro produto com o mesmo nome no estabelecimento
    const { data: produtoComMesmoNome, error: errorNome } = await supabaseAdmin
      .from('produtos')
      .select('codigo')
      .eq('nome_do_produto', nome_do_produto.trim())
      .eq('codigo_estabelecimento', produtoExistente.codigo_estabelecimento)
      .neq('codigo', codigo);

    if (errorNome) {
      console.error('Erro ao verificar nome duplicado:', errorNome);
      return NextResponse.json({
        success: false,
        message: 'Erro interno do servidor'
      }, { status: 500 });
    }

    if (produtoComMesmoNome && produtoComMesmoNome.length > 0) {
      return NextResponse.json({
        success: false,
        message: 'Já existe outro produto com este nome neste estabelecimento'
      }, { status: 409 });
    }

    // Preparar dados para atualização
    const dadosAtualizacao = {
      nome_do_produto: nome_do_produto.trim(),
      descricao: descricao?.trim() || null,
      preco: parseFloat(preco),
      estoque: parseInt(estoque),
      estoque_minimo: parseInt(estoque_minimo),
      categoria: categoria?.trim() || null,
      ativo: Boolean(ativo),
      url_da_imagem: url_da_imagem?.trim() || null,
      data_ultima_alteracao: new Date().toISOString()
    };

    console.log('Dados do produto para atualização:', dadosAtualizacao);

    // Atualizar produto no banco
    const { data: produtoAtualizado, error: errorAtualizacao } = await supabaseAdmin
      .from('produtos')
      .update(dadosAtualizacao)
      .eq('codigo', codigo)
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

    if (errorAtualizacao) {
      console.error('Erro ao atualizar produto:', errorAtualizacao);
      return NextResponse.json({
        success: false,
        message: 'Erro ao atualizar produto'
      }, { status: 500 });
    }

    console.log('Produto atualizado com sucesso:', produtoAtualizado);

    return NextResponse.json({
      success: true,
      message: 'Produto atualizado com sucesso',
      data: produtoAtualizado
    });

  } catch (error) {
    console.error('Erro interno na API de atualização de produtos:', error);
    return NextResponse.json({
      success: false,
      message: 'Erro interno do servidor'
    }, { status: 500 });
  }
}

// GET - Buscar produto específico
export async function GET(
  request: NextRequest,
  { params }: { params: { codigo: string } }
) {
  try {
    console.log('=== BUSCANDO PRODUTO ESPECÍFICO ===');
    
    // Verificar autenticação
    const { isAuthenticated, usuario: usuarioLogado, error: authError } = await verificarAutenticacao(request);
    
    if (!isAuthenticated) {
      console.log('Erro de autenticação:', authError);
      return NextResponse.json({
        success: false,
        message: authError || 'Acesso negado'
      }, { status: 401 });
    }

    const codigo = params.codigo;
    if (!codigo || codigo.trim() === '') {
      return NextResponse.json({
        success: false,
        message: 'Código do produto inválido'
      }, { status: 400 });
    }

    // Buscar produto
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
        codigo_estabelecimento,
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

    const { data: produto, error } = await query.single();

    if (error || !produto) {
      console.error('Erro ao buscar produto:', error);
      return NextResponse.json({
        success: false,
        message: 'Produto não encontrado'
      }, { status: 404 });
    }

    console.log('Produto encontrado:', produto);

    return NextResponse.json({
      success: true,
      data: produto
    });

  } catch (error) {
    console.error('Erro interno na API de busca de produto:', error);
    return NextResponse.json({
      success: false,
      message: 'Erro interno do servidor'
    }, { status: 500 });
  }
}

// DELETE - Excluir produto específico
export async function DELETE(
  request: NextRequest,
  { params }: { params: { codigo: string } }
) {
  try {
    console.log('=== EXCLUINDO PRODUTO ===');
    
    // Verificar autenticação
    const { isAuthenticated, usuario: usuarioLogado, error: authError } = await verificarAutenticacao(request);
    
    if (!isAuthenticated) {
      console.log('Erro de autenticação:', authError);
      return NextResponse.json({
        success: false,
        message: authError || 'Acesso negado'
      }, { status: 401 });
    }

    const codigo = params.codigo;
    if (!codigo || codigo.trim() === '') {
      return NextResponse.json({
        success: false,
        message: 'Código do produto inválido'
      }, { status: 400 });
    }

    // Verificar se o produto existe e se o usuário tem permissão para excluí-lo
    const { data: produtoExistente, error: errorVerificacao } = await supabaseAdmin
      .from('produtos')
      .select('codigo, codigo_estabelecimento, nome_do_produto')
      .eq('codigo', codigo)
      .single();

    if (errorVerificacao || !produtoExistente) {
      console.error('Erro ao verificar produto existente:', errorVerificacao);
      return NextResponse.json({
        success: false,
        message: 'Produto não encontrado'
      }, { status: 404 });
    }

    // Verificar permissão (usuário deve ser do mesmo estabelecimento ou administrador)
    if (usuarioLogado.tipo_usuario !== 'administrador' && 
        usuarioLogado.codigo_estabelecimento !== produtoExistente.codigo_estabelecimento) {
      return NextResponse.json({
        success: false,
        message: 'Você não tem permissão para excluir este produto'
      }, { status: 403 });
    }

    // Excluir produto
    const { error: errorExclusao } = await supabaseAdmin
      .from('produtos')
      .delete()
      .eq('codigo', codigo);

    if (errorExclusao) {
      console.error('Erro ao excluir produto:', errorExclusao);
      return NextResponse.json({
        success: false,
        message: 'Erro ao excluir produto'
      }, { status: 500 });
    }

    console.log('Produto excluído com sucesso:', produtoExistente.nome_do_produto);

    return NextResponse.json({
      success: true,
      message: 'Produto excluído com sucesso'
    });

  } catch (error) {
    console.error('Erro interno na API de exclusão de produtos:', error);
    return NextResponse.json({
      success: false,
      message: 'Erro interno do servidor'
    }, { status: 500 });
  }
}