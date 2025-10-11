import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Cliente com service role key para contornar RLS
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

export async function POST(
  request: NextRequest,
  { params }: { params: { codigo: string } }
) {
  try {
    const codigo = params.codigo;
    const { usuario_nome, usuario_email, usuario_senha, usuario_whatsapp } = await request.json();

    console.log('=== CRIANDO USUÁRIO ADMIN PARA ESTABELECIMENTO ===');
    console.log('Código do estabelecimento:', codigo);
    console.log('Dados do usuário:', { usuario_nome, usuario_email, usuario_whatsapp });

    // Validação de campos obrigatórios
    if (!usuario_nome || !usuario_email || !usuario_senha) {
      return NextResponse.json({
        success: false,
        message: 'Nome, email e senha são obrigatórios'
      }, { status: 400 });
    }

    // Verificar se o estabelecimento existe
    const { data: estabelecimento, error: estabelecimentoError } = await supabaseAdmin
      .from('estabelecimentos')
      .select('codigo, nome, email')
      .eq('codigo', codigo)
      .single();

    if (estabelecimentoError || !estabelecimento) {
      console.error('Estabelecimento não encontrado:', estabelecimentoError);
      return NextResponse.json({
        success: false,
        message: 'Estabelecimento não encontrado'
      }, { status: 404 });
    }

    // Verificar se já existe um usuário para este estabelecimento
    const { data: usuarioExistente } = await supabaseAdmin
      .from('usuarios')
      .select('codigo')
      .eq('codigo_estabelecimento', codigo)
      .eq('status', 'ativo')
      .single();

    if (usuarioExistente) {
      return NextResponse.json({
        success: false,
        message: 'Este estabelecimento já possui um usuário administrador ativo'
      }, { status: 400 });
    }

    // Verificar se o email já está em uso
    const { data: emailExistente } = await supabaseAdmin
      .from('usuarios')
      .select('codigo')
      .eq('email', usuario_email.toLowerCase().trim())
      .single();

    if (emailExistente) {
      return NextResponse.json({
        success: false,
        message: 'Este email já está cadastrado no sistema'
      }, { status: 400 });
    }

    // Buscar o código do tipo de usuário "estabelecimento"
    const { data: tipoEstabelecimento, error: errorTipo } = await supabaseAdmin
      .from('tipos_usuarios')
      .select('codigo')
      .eq('tipo', 'estabelecimento')
      .single();

    if (errorTipo || !tipoEstabelecimento) {
      console.error('Erro ao buscar tipo de usuário estabelecimento:', errorTipo);
      return NextResponse.json({
        success: false,
        message: 'Tipo de usuário "estabelecimento" não encontrado'
      }, { status: 500 });
    }

    // Criar usuário no Supabase Auth
    console.log('Criando usuário no Supabase Auth');
    const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: usuario_email.toLowerCase().trim(),
      password: usuario_senha,
      email_confirm: true,
      user_metadata: {
        nome: usuario_nome.trim(),
        sobrenome: null
      }
    });

    if (authError || !authUser.user) {
      console.error('Erro ao criar usuário no Supabase Auth:', authError);
      
      // Verificar se é erro de email já existente
      if (authError?.message?.includes('already been registered') || authError?.code === 'email_exists') {
        return NextResponse.json({
          success: false,
          message: 'Este email já está cadastrado no sistema de autenticação'
        }, { status: 400 });
      }
      
      return NextResponse.json({
        success: false,
        message: 'Erro ao criar conta de autenticação',
        error: authError?.message
      }, { status: 500 });
    }

    console.log('Usuário criado no Supabase Auth:', authUser.user.id);

    // Criar hash da senha
    const senhaHash = await bcrypt.hash(usuario_senha, 10);
    
    // Criar usuário na tabela usuarios
    const dadosUsuario = {
      auth_user_id: authUser.user.id,
      nome: usuario_nome.trim(),
      sobrenome: null,
      email: usuario_email.toLowerCase().trim(),
      whatsapp: usuario_whatsapp?.replace(/\D/g, '') || null,
      senha_hash: senhaHash,
      codigo_estabelecimento: parseInt(codigo),
      codigo_tipo_usuario: tipoEstabelecimento.codigo,
      status: 'ativo',
      data_criacao: new Date().toISOString(),
      data_ultima_alteracao: new Date().toISOString()
    };

    const { data: usuarioCriado, error: errorUsuario } = await supabaseAdmin
      .from('usuarios')
      .insert([dadosUsuario])
      .select(`
        codigo,
        nome,
        email,
        whatsapp,
        status,
        data_criacao,
        tipos_usuarios (
          tipo
        ),
        estabelecimentos (
          codigo,
          nome
        )
      `)
      .single();

    if (errorUsuario) {
      console.error('Erro ao criar usuário na tabela:', errorUsuario);
      
      // Limpar usuário do Supabase Auth se falhou na tabela
      try {
        await supabaseAdmin.auth.admin.deleteUser(authUser.user.id);
        console.log('Usuário removido do Supabase Auth devido ao erro na inserção');
      } catch (cleanupError) {
        console.error('Erro ao limpar usuário do Supabase Auth:', cleanupError);
      }
      
      return NextResponse.json({
        success: false,
        message: 'Erro ao criar usuário administrador',
        error: errorUsuario.message
      }, { status: 500 });
    }

    console.log('Usuário administrador criado com sucesso:', usuarioCriado);

    return NextResponse.json({
      success: true,
      message: 'Usuário administrador criado com sucesso para o estabelecimento',
      usuario: {
        codigo: usuarioCriado.codigo,
        nome: usuarioCriado.nome,
        email: usuarioCriado.email,
        whatsapp: usuarioCriado.whatsapp,
        status: usuarioCriado.status,
        tipo_usuario: usuarioCriado.tipos_usuarios?.tipo,
        estabelecimento: usuarioCriado.estabelecimentos
      }
    }, { status: 201 });

  } catch (error) {
    console.error('Erro inesperado ao criar usuário administrador:', error);
    return NextResponse.json({
      success: false,
      message: 'Erro interno do servidor'
    }, { status: 500 });
  }
}