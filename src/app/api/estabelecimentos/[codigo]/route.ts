import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Cliente com service role key para contornar RLS
const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

// GET - Buscar estabelecimento específico
export async function GET(
  request: NextRequest,
  { params }: { params: { codigo: string } }
) {
  try {
    const codigo = params.codigo;
    
    // Validação básica do código (UUID ou número)
    if (!codigo || codigo.trim() === '') {
      return NextResponse.json({
        success: false,
        message: 'Código do estabelecimento é obrigatório'
      }, { status: 400 });
    }

    const { data: estabelecimento, error } = await supabase
      .from('estabelecimentos')
      .select('*')
      .eq('codigo', codigo)
      .single();

    if (error) {
      console.error('Erro ao buscar estabelecimento:', error);
      return NextResponse.json({
        success: false,
        message: 'Erro ao buscar estabelecimento',
        error: error.message
      }, { status: 500 });
    }

    if (!estabelecimento) {
      return NextResponse.json({
        success: false,
        message: 'Estabelecimento não encontrado'
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: estabelecimento
    });

  } catch (error) {
    console.error('Erro ao buscar estabelecimento:', error);
    return NextResponse.json({
      success: false,
      message: 'Erro interno do servidor'
    }, { status: 500 });
  }
}

// PUT - Atualizar estabelecimento
export async function PUT(
  request: NextRequest,
  { params }: { params: { codigo: string } }
) {
  try {
    const codigo = params.codigo;
    
    // Validação básica do código (UUID ou número)
    if (!codigo || codigo.trim() === '') {
      return NextResponse.json({
        success: false,
        message: 'Código do estabelecimento é obrigatório'
      }, { status: 400 });
    }

    const body = await request.json();
    console.log('Dados recebidos para atualização:', body);
    
    const {
      tipo_estabelecimento,
      nome,
      cnpj,
      endereco,
      numero,
      bairro,
      cep,
      cidade,
      uf,
      complemento,
      telefone,
      email,
      nome_proprietario,
      whatsapp_proprietario,
      whatsapp_cozinha,
      nome_atendente_ia,
      whatsapp_atendente_ia,
      instance,
      serverurl,
      apikey,
      // Dados do usuário administrador (para criação se necessário)
      usuario_nome,
      usuario_sobrenome,
      usuario_email,
      usuario_senha,
      usuario_whatsapp
    } = body;

    // Validação de campos obrigatórios
    if (!tipo_estabelecimento || !nome || !cnpj || !uf) {
      return NextResponse.json({
        success: false,
        message: 'Campos obrigatórios: tipo_estabelecimento, nome, cnpj, uf'
      }, { status: 400 });
    }

    // Validação do tipo de estabelecimento
    const tiposValidos = [
      'hamburgueria', 'restaurante', 'acaiteria', 'espetaria', 
      'lanchonetes', 'marmitaria', 'confeitaria', 'outros'
    ];
    
    if (!tiposValidos.includes(tipo_estabelecimento.toLowerCase())) {
      return NextResponse.json({
        success: false,
        message: `Tipo de estabelecimento inválido. Tipos válidos: ${tiposValidos.join(', ')}`
      }, { status: 400 });
    }

    // Validação do UF
    const ufsValidos = [
      'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA',
      'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN',
      'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
    ];
    
    if (!ufsValidos.includes(uf.toUpperCase())) {
      return NextResponse.json({
        success: false,
        message: 'UF inválido'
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

    // Verificar se já existe outro estabelecimento com o mesmo CNPJ
    const { data: cnpjExistente, error: errorCnpj } = await supabase
      .from('estabelecimentos')
      .select('codigo')
      .eq('cnpj', cnpj)
      .neq('codigo', codigo);

    if (errorCnpj) {
      console.error('Erro ao verificar CNPJ:', errorCnpj);
      return NextResponse.json({
        success: false,
        message: 'Erro ao verificar CNPJ'
      }, { status: 500 });
    }

    if (cnpjExistente && cnpjExistente.length > 0) {
      return NextResponse.json({
        success: false,
        message: 'Já existe um estabelecimento cadastrado com este CNPJ'
      }, { status: 400 });
    }

    // Preparar dados para atualização
    const dadosAtualizacao = {
      tipo_estabelecimento: tipo_estabelecimento.toLowerCase(),
      nome: nome.trim(),
      cnpj: cnpj.replace(/\D/g, ''), // Remove caracteres não numéricos
      endereco: endereco?.trim() || null,
      numero: numero?.trim() || null,
      bairro: bairro?.trim() || null,
      cep: cep?.replace(/\D/g, '') || null,
      cidade: cidade?.trim() || null,
      uf: uf.toUpperCase(),
      complemento: complemento?.trim() || null,
      telefone: telefone?.replace(/\D/g, '') || null,
      email: email?.trim().toLowerCase() || null,
      nome_proprietario: nome_proprietario?.trim() || null,
      whatsapp_proprietario: whatsapp_proprietario?.replace(/\D/g, '') || null,
      whatsapp_cozinha: whatsapp_cozinha?.replace(/\D/g, '') || null,
      nome_atendente_ia: nome_atendente_ia?.trim() || null,
      whatsapp_atendente_ia: whatsapp_atendente_ia?.replace(/\D/g, '') || null,
      instance: instance?.trim() || null,
      serverurl: serverurl?.trim() || null,
      apikey: apikey?.trim() || null,
      data_ultima_alteracao: new Date().toISOString()
    };

    console.log('Dados preparados para atualização:', dadosAtualizacao);

    // Atualizar no banco de dados
    const { data, error } = await supabase
      .from('estabelecimentos')
      .update(dadosAtualizacao)
      .eq('codigo', codigo)
      .select()
      .single();

    if (error) {
      console.error('Erro ao atualizar estabelecimento:', error);
      return NextResponse.json({
        success: false,
        message: 'Erro ao atualizar estabelecimento',
        error: error.message
      }, { status: 500 });
    }

    console.log('Estabelecimento atualizado com sucesso:', data);

    // Verificar se precisa criar usuário administrador
    if (usuario_nome && usuario_email && usuario_senha) {
      console.log('=== CRIANDO USUÁRIO ADMIN DURANTE EDIÇÃO ===');
      
      // Verificar se já existe um usuário do tipo "estabelecimento" para este estabelecimento
      const { data: usuarioExistente } = await supabase
        .from('usuarios')
        .select(`
          codigo, 
          auth_user_id,
          tipos_usuarios!inner(tipo)
        `)
        .eq('codigo_estabelecimento', codigo)
        .eq('status', 'ativo')
        .eq('tipos_usuarios.tipo', 'estabelecimento')
        .single();

      if (!usuarioExistente) {
        // Buscar o código do tipo de usuário "estabelecimento"
        const { data: tipoEstabelecimento, error: errorTipo } = await supabase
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
        const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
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
          codigo_estabelecimento: codigo,
          codigo_tipo_usuario: tipoEstabelecimento.codigo,
          status: 'ativo',
          data_criacao: new Date().toISOString(),
          data_ultima_alteracao: new Date().toISOString()
        };

        const { data: usuarioCriado, error: errorUsuario } = await supabase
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
            await supabase.auth.admin.deleteUser(authUser.user.id);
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
          message: 'Estabelecimento atualizado e usuário administrador criado com sucesso!',
          data: data,
          usuario: {
            codigo: usuarioCriado.codigo,
            nome: usuarioCriado.nome,
            email: usuarioCriado.email,
            whatsapp: usuarioCriado.whatsapp,
            status: usuarioCriado.status,
            tipo_usuario: usuarioCriado.tipos_usuarios?.tipo,
            estabelecimento: usuarioCriado.estabelecimentos
          }
        });
      } else {
        console.log('Usuário já existe para este estabelecimento. Atualizando credenciais...', usuarioExistente);
        
        // Atualizar senha no Supabase Auth
        if (usuarioExistente.auth_user_id) {
          console.log('Atualizando senha no Supabase Auth para usuário:', usuarioExistente.auth_user_id);
          const { error: authUpdateError } = await supabase.auth.admin.updateUserById(
            usuarioExistente.auth_user_id,
            {
              password: usuario_senha,
              email: usuario_email.toLowerCase().trim(),
              user_metadata: {
                nome: usuario_nome.trim(),
                sobrenome: null
              }
            }
          );

          if (authUpdateError) {
            console.error('Erro ao atualizar usuário no Supabase Auth:', authUpdateError);
            return NextResponse.json({
              success: false,
              message: 'Erro ao atualizar credenciais de autenticação',
              error: authUpdateError.message
            }, { status: 500 });
          }

          console.log('Credenciais atualizadas no Supabase Auth com sucesso');
        }

        // Criar hash da nova senha
        const senhaHash = await bcrypt.hash(usuario_senha, 10);
        
        // Atualizar dados na tabela usuarios
        const dadosAtualizacaoUsuario = {
          nome: usuario_nome.trim(),
          email: usuario_email.toLowerCase().trim(),
          whatsapp: usuario_whatsapp?.replace(/\D/g, '') || null,
          senha_hash: senhaHash,
          data_ultima_alteracao: new Date().toISOString()
        };

        const { data: usuarioAtualizado, error: errorAtualizacaoUsuario } = await supabase
          .from('usuarios')
          .update(dadosAtualizacaoUsuario)
          .eq('codigo', usuarioExistente.codigo)
          .select(`
            codigo,
            nome,
            sobrenome,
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

        if (errorAtualizacaoUsuario) {
          console.error('Erro ao atualizar usuário na tabela:', errorAtualizacaoUsuario);
          return NextResponse.json({
            success: false,
            message: 'Erro ao atualizar dados do usuário administrador',
            error: errorAtualizacaoUsuario.message
          }, { status: 500 });
        }

        console.log('Usuário administrador atualizado com sucesso:', usuarioAtualizado);

        return NextResponse.json({
          success: true,
          message: 'Estabelecimento atualizado e credenciais do usuário administrador atualizadas com sucesso!',
          data: data,
          usuario: {
            codigo: usuarioAtualizado.codigo,
            nome: usuarioAtualizado.nome,
            email: usuarioAtualizado.email,
            whatsapp: usuarioAtualizado.whatsapp,
            status: usuarioAtualizado.status,
            tipo_usuario: usuarioAtualizado.tipos_usuarios?.tipo,
            estabelecimento: usuarioAtualizado.estabelecimentos
          }
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Estabelecimento atualizado com sucesso!',
      data: data
    });

  } catch (error) {
    console.error('Erro ao atualizar estabelecimento:', error);
    return NextResponse.json({
      success: false,
      message: 'Erro interno do servidor'
    }, { status: 500 });
  }
}

// DELETE - Excluir estabelecimento
export async function DELETE(
  request: NextRequest,
  { params }: { params: { codigo: string } }
) {
  try {
    const codigo = params.codigo;
    
    // Validação básica do código (UUID ou número)
    if (!codigo || codigo.trim() === '') {
      return NextResponse.json({
        success: false,
        message: 'Código do estabelecimento é obrigatório'
      }, { status: 400 });
    }

    console.log('=== INICIANDO EXCLUSÃO EM CASCATA DO ESTABELECIMENTO ===');
    console.log('Código do estabelecimento:', codigo);

    // Verificar se o estabelecimento existe
    const { data: estabelecimentoExistente, error: errorBusca } = await supabase
      .from('estabelecimentos')
      .select('codigo, nome')
      .eq('codigo', codigo)
      .single();

    if (errorBusca || !estabelecimentoExistente) {
      return NextResponse.json({
        success: false,
        message: 'Estabelecimento não encontrado'
      }, { status: 404 });
    }

    console.log('Estabelecimento encontrado:', estabelecimentoExistente.nome);

    // ETAPA 1: Buscar todos os usuários relacionados ao estabelecimento
    console.log('ETAPA 1: Buscando usuários relacionados ao estabelecimento...');
    const { data: usuariosRelacionados, error: errorUsuarios } = await supabase
      .from('usuarios')
      .select('codigo, nome, email, auth_user_id')
      .eq('codigo_estabelecimento', codigo);

    if (errorUsuarios) {
      console.error('Erro ao buscar usuários relacionados:', errorUsuarios);
      return NextResponse.json({
        success: false,
        message: 'Erro ao buscar usuários relacionados ao estabelecimento'
      }, { status: 500 });
    }

    console.log(`Encontrados ${usuariosRelacionados?.length || 0} usuários relacionados`);

    // ETAPA 2: Excluir usuários do Supabase Auth (otimizado)
    const usuariosExcluidos = [];
    const errosExclusao = [];

    if (usuariosRelacionados && usuariosRelacionados.length > 0) {
      console.log('ETAPA 2: Excluindo usuários do Supabase Auth (otimizado)...');
      
      // Otimização: Buscar todos os usuários do Auth uma única vez
      const { data: usersList, error: listError } = await supabase.auth.admin.listUsers();
      
      if (listError) {
        console.error('Erro ao listar usuários do Auth:', listError);
        errosExclusao.push('Falha ao buscar usuários no Auth');
      } else {
        // Criar um mapa para busca rápida por email
        const authUsersMap = new Map();
        usersList.users?.forEach(user => {
          if (user.email) {
            authUsersMap.set(user.email, user);
          }
        });

        // Processar exclusões em paralelo (limitado para evitar sobrecarga)
        const batchSize = 5; // Processar 5 usuários por vez
        for (let i = 0; i < usuariosRelacionados.length; i += batchSize) {
          const batch = usuariosRelacionados.slice(i, i + batchSize);
          
          const promises = batch.map(async (usuario) => {
            try {
              console.log(`Excluindo usuário do Auth: ${usuario.email}`);
              
              const authUser = authUsersMap.get(usuario.email);
              
              if (authUser) {
                const { error: deleteAuthError } = await supabase.auth.admin.deleteUser(authUser.id);
                
                if (deleteAuthError) {
                  console.error(`Erro ao excluir usuário ${usuario.email} do Auth:`, deleteAuthError);
                  errosExclusao.push(`Falha ao excluir usuário ${usuario.email} do Auth`);
                  return null;
                }
                
                console.log(`✅ Usuário ${usuario.email} excluído do Auth com sucesso`);
              } else {
                console.log(`⚠️ Usuário ${usuario.email} não encontrado no Auth (pode já ter sido excluído)`);
              }
              
              return usuario;
              
            } catch (error) {
              console.error(`Erro inesperado ao excluir usuário ${usuario.email}:`, error);
              errosExclusao.push(`Erro inesperado ao excluir usuário ${usuario.email}`);
              return null;
            }
          });

          // Aguardar o lote atual
          const results = await Promise.all(promises);
          results.forEach(result => {
            if (result) {
              usuariosExcluidos.push(result);
            }
          });
        }
      }
    }

    // ETAPA 3: Excluir usuários da tabela usuarios
    if (usuariosRelacionados && usuariosRelacionados.length > 0) {
      console.log('ETAPA 3: Excluindo usuários da tabela usuarios...');
      
      const { error: errorExclusaoUsuarios } = await supabase
        .from('usuarios')
        .delete()
        .eq('codigo_estabelecimento', codigo);

      if (errorExclusaoUsuarios) {
        console.error('Erro ao excluir usuários da tabela:', errorExclusaoUsuarios);
        return NextResponse.json({
          success: false,
          message: 'ATENÇÃO: Usuários foram excluídos do sistema de autenticação, mas houve falha ao remover da base de dados. Contate o administrador.',
          authDeleted: usuariosExcluidos.length,
          tableDeleted: false,
          errors: errosExclusao
        }, { status: 500 });
      }

      console.log(`✅ ${usuariosRelacionados.length} usuários excluídos da tabela com sucesso`);
    }

    // ETAPA 4: Excluir o estabelecimento
    console.log('ETAPA 4: Excluindo o estabelecimento...');
    const { error: errorExclusaoEstabelecimento } = await supabase
      .from('estabelecimentos')
      .delete()
      .eq('codigo', codigo);

    if (errorExclusaoEstabelecimento) {
      console.error('Erro ao excluir estabelecimento:', errorExclusaoEstabelecimento);
      return NextResponse.json({
        success: false,
        message: 'Erro ao excluir estabelecimento. Usuários relacionados foram removidos.',
        error: errorExclusaoEstabelecimento.message,
        usuariosExcluidos: usuariosExcluidos.length
      }, { status: 500 });
    }

    console.log('✅ EXCLUSÃO EM CASCATA CONCLUÍDA COM SUCESSO');
    console.log(`- Estabelecimento: ${estabelecimentoExistente.nome}`);
    console.log(`- Usuários excluídos: ${usuariosExcluidos.length}`);
    console.log(`- Erros durante exclusão: ${errosExclusao.length}`);

    return NextResponse.json({
      success: true,
      message: `Estabelecimento "${estabelecimentoExistente.nome}" e todos os dados relacionados foram excluídos com sucesso!`,
      detalhes: {
        estabelecimento: estabelecimentoExistente.nome,
        usuariosExcluidos: usuariosExcluidos.length,
        errosExclusao: errosExclusao.length > 0 ? errosExclusao : null
      }
    });

  } catch (error) {
    console.error('Erro interno na exclusão em cascata:', error);
    return NextResponse.json({
      success: false,
      message: 'Erro interno do servidor durante a exclusão em cascata'
    }, { status: 500 });
  }
}