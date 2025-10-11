import { NextRequest, NextResponse } from 'next/server';
import { supabase, supabaseAdmin } from '@/lib/supabase';
import { verificarAutenticacao } from '@/lib/auth-utils';

// GET - Buscar usuário específico
export async function GET(
  request: NextRequest,
  { params }: { params: { codigo: string } }
) {
  try {
    const { codigo } = params;

    const { data: usuario, error } = await supabase
      .from('usuarios')
      .select(`
        codigo,
        nome,
        sobrenome,
        email,
        whatsapp,
        status,
        codigo_estabelecimento,
        data_criacao,
        data_ultima_alteracao,
        tipos_usuarios (
          codigo,
          tipo
        )
      `)
      .eq('codigo', codigo)
      .single();

    if (error || !usuario) {
      return NextResponse.json(
        { error: 'Usuário não encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({ 
      success: true,
      usuario 
    });
  } catch (error) {
    console.error('Erro interno:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// PUT - Atualizar usuário específico
export async function PUT(
  request: NextRequest,
  { params }: { params: { codigo: string } }
) {
  try {
    const { codigo } = params;
    const dadosUsuario = await request.json();

    // Remover campos que não devem ser atualizados diretamente
    const { codigo: _, senha, confirmar_senha, confirmarSenha, ...dadosAtualizacao } = dadosUsuario;

    // Se senha foi fornecida, hash ela
    if (senha && senha.trim() !== '') {
      const bcrypt = require('bcryptjs');
      dadosAtualizacao.senha_hash = await bcrypt.hash(senha, 10);
    }

    // Adicionar timestamp de atualização
    dadosAtualizacao.data_ultima_alteracao = new Date().toISOString();

    const { data: usuario, error } = await supabaseAdmin
      .from('usuarios')
      .update(dadosAtualizacao)
      .eq('codigo', codigo)
      .select(`
        codigo,
        nome,
        sobrenome,
        email,
        whatsapp,
        status,
        codigo_estabelecimento,
        data_criacao,
        data_ultima_alteracao
      `)
      .single();

    if (error) {
      console.error('Erro ao atualizar usuário:', error);
      return NextResponse.json(
        { 
          success: false,
          error: 'Erro ao atualizar usuário',
          details: error.message 
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Usuário atualizado com sucesso',
      usuario
    });
  } catch (error) {
    console.error('Erro interno:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Erro interno do servidor' 
      },
      { status: 500 }
    );
  }
}

// DELETE - Excluir usuário específico
// PADRÃO OBRIGATÓRIO: Sempre excluir do Supabase Auth ANTES da tabela usuarios
// Se falhar no Auth, NÃO excluir da tabela para evitar usuários órfãos
export async function DELETE(
  request: NextRequest,
  { params }: { params: { codigo: string } }
) {
  try {
    const { codigo } = params;

    console.log('=== DEBUG EXCLUSÃO USUÁRIO (PADRÃO DUPLO) ===');
    console.log('Código recebido:', codigo);
    console.log('Tipo do código:', typeof codigo);

    // Converter código para número se necessário
    const codigoNumerico = isNaN(Number(codigo)) ? codigo : Number(codigo);
    console.log('Código convertido:', codigoNumerico);

    // VERIFICAÇÃO DE SEGURANÇA: Verificar autenticação e impedir auto-exclusão
    const authResult = await verificarAutenticacao(request);
    if (!authResult.isAuthenticated) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Não autorizado' 
        },
        { status: 401 }
      );
    }

    const usuarioLogado = authResult.usuario;
    console.log('Usuário logado:', { codigo: usuarioLogado.codigo, tipo: usuarioLogado.tipo_usuario });

    // PROTEÇÃO CRÍTICA: Impedir que administrador se delete
    if (usuarioLogado.codigo === codigoNumerico) {
      console.log('TENTATIVA DE AUTO-EXCLUSÃO BLOQUEADA:', {
        usuarioLogado: usuarioLogado.codigo,
        usuarioParaExcluir: codigoNumerico,
        tipoUsuario: usuarioLogado.tipo_usuario
      });
      
      return NextResponse.json(
        { 
          success: false,
          error: 'Você não pode excluir sua própria conta. Para manter a segurança do sistema, solicite a outro administrador que faça esta operação.' 
        },
        { status: 403 }
      );
    }

    // ETAPA 1: Buscar o usuário para obter o email (necessário para excluir do Supabase Auth)
    const { data: usuarioParaExcluir, error: errorBusca } = await supabaseAdmin
      .from('usuarios')
      .select('codigo, nome, email')
      .eq('codigo', codigoNumerico)
      .single();

    if (errorBusca || !usuarioParaExcluir) {
      console.log('Usuário não encontrado para exclusão');
      return NextResponse.json(
        { 
          success: false,
          error: 'Usuário não encontrado' 
        },
        { status: 404 }
      );
    }

    console.log('Usuário encontrado para exclusão:', usuarioParaExcluir);

    // ETAPA 2: PRIMEIRO excluir do Supabase Auth (CRÍTICO!)
    let authUserDeleted = false;
    try {
      console.log('ETAPA 2: Excluindo do Supabase Auth primeiro...');
      console.log('Email do usuário:', usuarioParaExcluir.email);
      console.log('Verificando configuração do supabaseAdmin...');
      console.log('URL:', process.env.NEXT_PUBLIC_SUPABASE_URL ? 'Definida' : 'NÃO DEFINIDA');
      console.log('Service Role Key:', process.env.SUPABASE_SERVICE_ROLE_KEY ? 'Definida' : 'NÃO DEFINIDA');
      
      // Buscar o usuário no Auth pelo email usando listUsers
      console.log('Buscando usuário no Auth...');
      const { data: usersList, error: listError } = await supabaseAdmin.auth.admin.listUsers();
      
      console.log('Resultado da busca de usuários:', {
        totalUsers: usersList?.users?.length || 0,
        listError: listError ? {
          message: listError.message,
          status: listError.status,
          statusText: listError.statusText
        } : 'Sem erro'
      });
      
      if (listError) {
        console.error('Erro crítico ao listar usuários do Auth:', {
          message: listError.message,
          status: listError.status,
          statusText: listError.statusText,
          fullError: listError
        });
        throw new Error(`Falha ao acessar sistema de autenticação: ${listError.message} (Status: ${listError.status})`);
      }
      
      // Procurar o usuário pelo email
      const authUser = usersList?.users?.find(user => user.email === usuarioParaExcluir.email);
      
      console.log('Usuário encontrado no Auth:', {
        found: !!authUser,
        userId: authUser?.id || 'N/A',
        email: authUser?.email || 'N/A'
      });
      
      if (authUser) {
        console.log('Excluindo usuário do Auth, ID:', authUser.id);
        
        // Excluir o usuário do Auth
        console.log('Chamando deleteUser...');
        const { error: deleteAuthError } = await supabaseAdmin.auth.admin.deleteUser(authUser.id);
        
        console.log('Resultado deleteUser:', {
          deleteAuthError: deleteAuthError ? {
            message: deleteAuthError.message,
            status: deleteAuthError.status,
            statusText: deleteAuthError.statusText
          } : 'Sem erro'
        });
        
        if (deleteAuthError) {
          console.error('Erro crítico ao excluir usuário do Auth:', {
            message: deleteAuthError.message,
            status: deleteAuthError.status,
            statusText: deleteAuthError.statusText,
            fullError: deleteAuthError
          });
          throw new Error(`Falha ao excluir usuário do sistema de autenticação: ${deleteAuthError.message} (Status: ${deleteAuthError.status})`);
        } else {
          console.log('✅ Usuário excluído do Auth com sucesso');
          authUserDeleted = true;
        }
      } else {
        console.log('Usuário não encontrado no Auth - continuando...');
        authUserDeleted = true; // Considerar como sucesso se não existe
      }
    } catch (authError) {
      console.error('ERRO CRÍTICO na exclusão do Auth:', {
        message: authError instanceof Error ? authError.message : 'Erro desconhecido',
        stack: authError instanceof Error ? authError.stack : 'N/A',
        fullError: authError
      });
      return NextResponse.json(
        { 
          success: false,
          error: 'Falha ao excluir usuário do sistema de autenticação. Operação cancelada para evitar inconsistências.',
          details: authError instanceof Error ? authError.message : 'Erro desconhecido no Auth'
        },
        { status: 500 }
      );
    }

    // ETAPA 3: Só excluir da tabela SE a exclusão do Auth foi bem-sucedida
    if (!authUserDeleted) {
      console.error('ERRO: Exclusão do Auth não foi confirmada - cancelando operação');
      return NextResponse.json(
        { 
          success: false,
          error: 'Falha na exclusão do sistema de autenticação. Operação cancelada.'
        },
        { status: 500 }
      );
    }

    console.log('ETAPA 3: Excluindo da tabela usuarios...');
    const { data: usuariosExcluidos, error } = await supabaseAdmin
      .from('usuarios')
      .delete()
      .eq('codigo', codigoNumerico)
      .select('codigo, nome, email');

    console.log('Resultado da exclusão da tabela:', {
      usuariosExcluidos,
      error
    });

    if (error) {
      console.error('ERRO CRÍTICO: Falha ao excluir da tabela após sucesso no Auth:', error);
      // IMPORTANTE: Usuário já foi excluído do Auth, mas falhou na tabela
      // Isso é um estado inconsistente que precisa ser reportado
      return NextResponse.json(
        { 
          success: false,
          error: 'ATENÇÃO: Usuário foi excluído do sistema de autenticação, mas houve falha ao remover da base de dados. Contate o administrador.',
          details: error.message,
          authDeleted: true,
          tableDeleted: false
        },
        { status: 500 }
      );
    }

    // Se nenhum usuário foi excluído da tabela, significa que não foi encontrado
    if (!usuariosExcluidos || usuariosExcluidos.length === 0) {
      console.log('AVISO: Usuário não encontrado na tabela, mas foi excluído do Auth');
      return NextResponse.json(
        { 
          success: true,
          message: 'Usuário excluído do sistema de autenticação (não encontrado na base de dados)',
          authDeleted: true,
          tableDeleted: false
        }
      );
    }

    const usuarioExcluido = usuariosExcluidos[0];
    console.log('✅ SUCESSO COMPLETO: Usuário excluído de ambos os sistemas:', usuarioExcluido);

    return NextResponse.json({
      success: true,
      message: `Usuário ${usuarioExcluido.nome} (${usuarioExcluido.email}) foi excluído completamente do sistema`,
      authDeleted: true,
      tableDeleted: true
    });
  } catch (error) {
    console.error('Erro interno na exclusão:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Erro interno do servidor' 
      },
      { status: 500 }
    );
  }
}