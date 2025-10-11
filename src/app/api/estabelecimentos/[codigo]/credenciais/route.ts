import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

export async function PUT(
  request: NextRequest,
  { params }: { params: { codigo: string } }
) {
  try {
    const codigo = params.codigo;
    
    // Validação básica do código
    if (!codigo || codigo.trim() === '') {
      return NextResponse.json({
        success: false,
        message: 'Código do estabelecimento é obrigatório'
      }, { status: 400 });
    }

    const body = await request.json();
    console.log('Dados recebidos para atualização de credenciais:', body);
    
    const {
      usuario_nome,
      usuario_email,
      usuario_senha,
      usuario_whatsapp
    } = body;

    // Validação de campos obrigatórios para credenciais
    if (!usuario_nome || !usuario_email || !usuario_senha) {
      return NextResponse.json({
        success: false,
        message: 'Campos obrigatórios: usuario_nome, usuario_email, usuario_senha'
      }, { status: 400 });
    }

    // Verificar se o estabelecimento existe
    const { data: estabelecimentoExistente, error: errorBusca } = await supabase
      .from('estabelecimentos')
      .select('codigo')
      .eq('codigo', codigo)
      .single();

    if (errorBusca || !estabelecimentoExistente) {
      return NextResponse.json({
        success: false,
        message: 'Estabelecimento não encontrado'
      }, { status: 404 });
    }

    // Verificar se já existe um usuário do tipo "estabelecimento" para este estabelecimento
    const { data: usuarioExistente, error: errorUsuario } = await supabase
      .from('usuarios')
      .select(`
        id,
        email,
        nome,
        whatsapp,
        auth_user_id,
        tipos_usuarios!inner(tipo)
      `)
      .eq('codigo_estabelecimento', codigo)
      .eq('status', 'ativo')
      .eq('tipos_usuarios.tipo', 'estabelecimento')
      .single();

    if (errorUsuario && errorUsuario.code !== 'PGRST116') {
      console.error('Erro ao buscar usuário existente:', errorUsuario);
      return NextResponse.json({
        success: false,
        message: 'Erro ao verificar usuário existente'
      }, { status: 500 });
    }

    if (!usuarioExistente) {
      // Criar novo usuário do estabelecimento
      console.log('=== CRIANDO NOVO USUÁRIO DO ESTABELECIMENTO ===');
      
      // Buscar o tipo de usuário "estabelecimento"
      const { data: tipoUsuario, error: errorTipo } = await supabase
        .from('tipos_usuarios')
        .select('id')
        .eq('tipo', 'estabelecimento')
        .single();

      if (errorTipo || !tipoUsuario) {
        console.error('Erro ao buscar tipo de usuário:', errorTipo);
        return NextResponse.json({
          success: false,
          message: 'Tipo de usuário "estabelecimento" não encontrado'
        }, { status: 500 });
      }

      // Criar usuário no Supabase Auth
      const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
        email: usuario_email.trim().toLowerCase(),
        password: usuario_senha,
        email_confirm: true,
        user_metadata: {
          nome: usuario_nome.trim(),
          whatsapp: usuario_whatsapp?.replace(/\D/g, '') || null,
          codigo_estabelecimento: codigo,
          tipo_usuario: 'estabelecimento'
        }
      });

      if (authError || !authUser.user) {
        console.error('Erro ao criar usuário no Auth:', authError);
        return NextResponse.json({
          success: false,
          message: 'Erro ao criar usuário de autenticação',
          error: authError?.message
        }, { status: 500 });
      }

      // Gerar hash da senha
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(usuario_senha, saltRounds);

      // Inserir na tabela usuarios
      const { data: novoUsuario, error: errorInsert } = await supabase
        .from('usuarios')
        .insert({
          auth_user_id: authUser.user.id,
          nome: usuario_nome.trim(),
          email: usuario_email.trim().toLowerCase(),
          whatsapp: usuario_whatsapp?.replace(/\D/g, '') || null,
          senha_hash: hashedPassword,
          codigo_estabelecimento: codigo,
          tipo_usuario_id: tipoUsuario.id,
          status: 'ativo',
          data_criacao: new Date().toISOString()
        })
        .select()
        .single();

      if (errorInsert) {
        console.error('Erro ao inserir usuário na tabela:', errorInsert);
        
        // Limpar usuário criado no Auth em caso de erro
        await supabase.auth.admin.deleteUser(authUser.user.id);
        
        return NextResponse.json({
          success: false,
          message: 'Erro ao criar usuário na base de dados',
          error: errorInsert.message
        }, { status: 500 });
      }

      console.log('Novo usuário do estabelecimento criado:', novoUsuario);

      return NextResponse.json({
        success: true,
        message: 'Credenciais do estabelecimento criadas com sucesso',
        data: {
          usuario: {
            id: novoUsuario.id,
            nome: novoUsuario.nome,
            email: novoUsuario.email,
            whatsapp: novoUsuario.whatsapp
          }
        }
      });

    } else {
      // Atualizar usuário existente
      console.log('=== ATUALIZANDO CREDENCIAIS DO USUÁRIO EXISTENTE ===');
      
      // Atualizar senha no Supabase Auth
      const { error: authUpdateError } = await supabase.auth.admin.updateUserById(
        usuarioExistente.auth_user_id,
        {
          password: usuario_senha,
          user_metadata: {
            nome: usuario_nome.trim(),
            whatsapp: usuario_whatsapp?.replace(/\D/g, '') || null,
            codigo_estabelecimento: codigo,
            tipo_usuario: 'estabelecimento'
          }
        }
      );

      if (authUpdateError) {
        console.error('Erro ao atualizar senha no Auth:', authUpdateError);
        return NextResponse.json({
          success: false,
          message: 'Erro ao atualizar senha de autenticação',
          error: authUpdateError.message
        }, { status: 500 });
      }

      // Gerar novo hash da senha
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(usuario_senha, saltRounds);

      // Atualizar dados do usuário na tabela
      const { data: usuarioAtualizado, error: errorUpdate } = await supabase
        .from('usuarios')
        .update({
          nome: usuario_nome.trim(),
          email: usuario_email.trim().toLowerCase(),
          whatsapp: usuario_whatsapp?.replace(/\D/g, '') || null,
          senha_hash: hashedPassword,
          data_ultima_alteracao: new Date().toISOString()
        })
        .eq('id', usuarioExistente.id)
        .select()
        .single();

      if (errorUpdate) {
        console.error('Erro ao atualizar usuário na tabela:', errorUpdate);
        return NextResponse.json({
          success: false,
          message: 'Erro ao atualizar dados do usuário',
          error: errorUpdate.message
        }, { status: 500 });
      }

      console.log('Credenciais do usuário atualizadas:', usuarioAtualizado);

      return NextResponse.json({
        success: true,
        message: 'Credenciais do estabelecimento atualizadas com sucesso',
        data: {
          usuario: {
            id: usuarioAtualizado.id,
            nome: usuarioAtualizado.nome,
            email: usuarioAtualizado.email,
            whatsapp: usuarioAtualizado.whatsapp
          }
        }
      });
    }

  } catch (error) {
    console.error('Erro geral na atualização de credenciais:', error);
    return NextResponse.json({
      success: false,
      message: 'Erro interno do servidor',
      error: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}