import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Suportar payload aninhado { entregador, usuario } ou plano
    const payload = body?.entregador ? body.entregador : body;
    // Capturar payload de usuário (opcional) quando enviado do frontend
    const usuarioPayload = body?.usuario ? body.usuario : null;
    
    const {
      nome,
      sobrenome,
      email,
      categoria_habilitacao,
      tipo_veiculo,
      observacao,
      codigo_estabelecimento,
      status = 'ativo'
    } = payload;

    // Validações básicas
    if (!nome) {
      return NextResponse.json(
        { error: 'Nome é obrigatório' },
        { status: 400 }
      );
    }

    if (!codigo_estabelecimento) {
      return NextResponse.json(
        { error: 'Código do estabelecimento é obrigatório' },
        { status: 400 }
      );
    }

    // Verificar se o estabelecimento existe
    const { data: estabelecimento, error: estabelecimentoError } = await supabase
      .from('estabelecimentos')
      .select('codigo')
      .eq('codigo', codigo_estabelecimento)
      .single();

    if (estabelecimentoError || !estabelecimento) {
      console.error('Erro ao buscar estabelecimento:', estabelecimentoError);
      console.error('Código do estabelecimento:', codigo_estabelecimento);
      return NextResponse.json(
        { error: 'Estabelecimento não encontrado' },
        { status: 400 }
      );
    }

    // Verificar se já existe entregador com o mesmo email (se fornecido)
    if (email) {
      const { data: entregadorExistente } = await supabase
        .from('entregadores')
        .select('codigo')
        .eq('email', email)
        .eq('codigo_estabelecimento', codigo_estabelecimento)
        .single();

      if (entregadorExistente) {
        return NextResponse.json(
          { error: 'Já existe um entregador cadastrado com este email neste estabelecimento' },
          { status: 400 }
        );
      }
    }

    // Se houver usuarioPayload, criar usuário vinculado primeiro
    let usuarioCriado: any = null;
    let usuarioAuthId: string | null = null;
    if (usuarioPayload?.email && usuarioPayload?.senha) {
      try {
        // Validar e normalizar payload de usuário
        const usuarioEmail = (usuarioPayload.email || email)?.trim().toLowerCase();
        const usuarioNome = `${usuarioPayload.nome || nome || ''} ${usuarioPayload.sobrenome || sobrenome || ''}`.trim();
        const tipoUsuario = usuarioPayload.tipo_usuario || 'entregador';
        const codigoDoEstabelecimento = usuarioPayload.codigo_estabelecimento || codigo_estabelecimento;
        
        // Verificar existência de e-mail
        const { data: usuarioExistente, error: usuarioExistenteError } = await supabase
          .from('usuarios')
          .select('*')
          .eq('email', usuarioEmail)
          .maybeSingle();
        if (usuarioExistenteError) {
          console.error('Erro verificando usuário existente:', usuarioExistenteError);
          throw new Error('Falha interna ao verificar usuário existente');
        }
        if (usuarioExistente) {
          throw new Error('E-mail de usuário já cadastrado');
        }
        
        // Criar no Supabase Auth
        const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
          email: usuarioEmail,
          password: usuarioPayload.senha,
          email_confirm: true
        });
        if (authError) {
          console.error('Erro Supabase Auth createUser:', authError);
          throw new Error('Falha ao criar credenciais de acesso');
        }
        
        console.log('Auth user criado:', authUser);
        usuarioAuthId = authUser?.user?.id || null;
        
        if (!usuarioAuthId) {
          console.error('Auth user ID não foi retornado');
          throw new Error('Falha ao obter ID do usuário de autenticação');
        }
        
        // Hash da senha
        const senhaHash = await bcrypt.hash(usuarioPayload.senha, 10);
        
        // Buscar o código do tipo de usuário 'entregador'
        const { data: tipoEntregadorData, error: tipoEntregadorError } = await supabase
          .from('tipos_usuarios')
          .select('codigo')
          .eq('tipo', 'entregador')
          .single();
        
        if (tipoEntregadorError || !tipoEntregadorData) {
          console.error('Erro ao buscar tipo entregador:', tipoEntregadorError);
          throw new Error('Tipo de usuário entregador não encontrado');
        }

        // Inserir na tabela usuarios
        const { data: usuarioInsert, error: usuarioInsertError } = await supabase
          .from('usuarios')
          .insert({
            nome: usuarioNome || nome,
            email: usuarioEmail,
            senha_hash: senhaHash,
            codigo_tipo_usuario: tipoEntregadorData.codigo,
            codigo_estabelecimento: codigoDoEstabelecimento,
            status: usuarioPayload.status ?? 'ativo',
            auth_user_id: usuarioAuthId
          })
          .select()
          .single();
        if (usuarioInsertError) {
          console.error('Erro ao inserir usuário:', usuarioInsertError);
          console.error('Dados do usuário:', {
            nome: usuarioNome || nome,
            email: usuarioEmail,
            codigo_tipo_usuario: tipoEntregadorData.codigo,
            codigo_estabelecimento: codigoDoEstabelecimento,
            status: usuarioPayload.status ?? 'ativo',
            auth_user_id: usuarioAuthId
          });
          // Rollback: remover auth user
          if (authUser?.user?.id) {
            try {
              await supabase.auth.admin.deleteUser(authUser.user.id);
            } catch (rbErr) {
              console.error('Falha no rollback do usuário no Auth:', rbErr);
            }
          }
          throw new Error('Falha ao criar usuário vinculado');
        }
        usuarioCriado = usuarioInsert;
      } catch (userCreateErr: any) {
        return NextResponse.json({ error: userCreateErr.message || 'Erro ao criar usuário' }, { status: 400 });
      }
    }

    // Inserir entregador
    const { data: inserted, error: insertError } = await supabase
      .from('entregadores')
      .insert({
        nome,
        sobrenome,
        email,
        categoria_habilitacao,
        tipo_veiculo,
        observacao,
        codigo_estabelecimento,
        status
      })
      .select()
      .single();

    if (insertError) {
      console.error('Erro ao inserir entregador:', insertError);
      // Rollback do usuário criado, se houver
      if (usuarioCriado?.codigo) {
        try {
          await supabase.from('usuarios').delete().eq('codigo', usuarioCriado.codigo);
        } catch (rbErr) {
          console.error('Falha ao fazer rollback do usuário criado:', rbErr);
        }
      }
      if (usuarioAuthId) {
        try {
          await supabase.auth.admin.deleteUser(usuarioAuthId);
        } catch (rbAuthErr) {
          console.error('Falha ao fazer rollback do usuário no Auth:', rbAuthErr);
        }
      }
      return NextResponse.json(
        { error: 'Erro interno do servidor ao cadastrar entregador' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: 'Entregador cadastrado com sucesso',
      entregador: inserted
    });

  } catch (error) {
    console.error('Erro na API de entregadores:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const codigo_estabelecimento = searchParams.get('codigo_estabelecimento');

    let query = supabase
      .from('entregadores')
      .select(`
        codigo,
        nome,
        sobrenome,
        email,
        categoria_habilitacao,
        tipo_veiculo,
        status,
        observacao,
        data_criacao,
        data_ultima_alteracao,
        estabelecimentos (
          nome
        )
      `)
      .order('nome', { ascending: true });

    // Filtrar por estabelecimento se fornecido
    if (codigo_estabelecimento) {
      query = query.eq('codigo_estabelecimento', codigo_estabelecimento);
    }

    const { data: entregadores, error } = await query;

    if (error) {
      console.error('Erro ao buscar entregadores:', error);
      return NextResponse.json(
        { error: 'Erro ao buscar entregadores' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      entregadores: entregadores || []
    });

  } catch (error) {
    console.error('Erro na API de entregadores (GET):', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { searchParams } = new URL(request.url);
    
    // Pegar o código do query parameter ou do body
    const codigo = searchParams.get('codigo') || body?.codigo || body?.entregador?.codigo;
    
    // Suportar payload aninhado { entregador, usuario } ou plano
    const payload = body?.entregador ? body.entregador : body;
    // Capturar payload de usuário (opcional)
    const usuarioPayload = body?.usuario ? body.usuario : null;

    const {
      nome,
      sobrenome,
      email,
      categoria_habilitacao,
      tipo_veiculo,
      observacao,
      status
    } = payload;

    // Validações básicas
    if (!codigo) {
      return NextResponse.json(
        { error: 'Código do entregador é obrigatório' },
        { status: 400 }
      );
    }

    if (!nome) {
      return NextResponse.json(
        { error: 'Nome é obrigatório' },
        { status: 400 }
      );
    }

    // Verificar se o entregador existe
    const { data: entregadorExistente, error: entregadorError } = await supabase
      .from('entregadores')
      .select('codigo, codigo_estabelecimento')
      .eq('codigo', codigo)
      .single();

    if (entregadorError || !entregadorExistente) {
      return NextResponse.json(
        { error: 'Entregador não encontrado' },
        { status: 404 }
      );
    }

    // Verificar se já existe outro entregador com o mesmo email (se fornecido)
    if (email) {
      const { data: outroEntregador } = await supabase
        .from('entregadores')
        .select('codigo')
        .eq('email', email)
        .eq('codigo_estabelecimento', entregadorExistente.codigo_estabelecimento)
        .neq('codigo', codigo)
        .single();

      if (outroEntregador) {
        return NextResponse.json(
          { error: 'Já existe outro entregador cadastrado com este email neste estabelecimento' },
          { status: 400 }
        );
      }
    }

    // Se houver usuarioPayload, criar/atualizar usuário vinculado
        let codigoUsuarioVinculado: number | null = null;
        if (usuarioPayload && (usuarioPayload.email || usuarioPayload.senha || usuarioPayload.nome || usuarioPayload.sobrenome)) {
          try {
            const usuarioEmail = (usuarioPayload.email || email || '').trim().toLowerCase();
            const usuarioNome = `${usuarioPayload.nome || nome || ''} ${usuarioPayload.sobrenome || sobrenome || ''}`.trim();
            const codigoDoEstabelecimento = entregadorExistente.codigo_estabelecimento;

            // Buscar o código do tipo de usuário 'entregador'
            const { data: tipoEntregadorData, error: tipoEntregadorError } = await supabase
              .from('tipos_usuarios')
              .select('codigo')
              .eq('tipo', 'entregador')
              .single();
            
            if (tipoEntregadorError || !tipoEntregadorData) {
              console.error('Erro ao buscar tipo entregador:', tipoEntregadorError);
              throw new Error('Tipo de usuário entregador não encontrado');
            }

            // Buscar usuário vinculado pelo email do entregador
            const { data: usuarioVinculado } = await supabase
              .from('usuarios')
              .select('codigo')
              .eq('email', email || '')
              .eq('codigo_estabelecimento', codigoDoEstabelecimento)
              .maybeSingle();

            if (usuarioVinculado) {
              // Atualizar usuário existente vinculado
              const updateUsuario: any = {
                codigo_tipo_usuario: tipoEntregadorData.codigo,
                codigo_estabelecimento: codigoDoEstabelecimento,
                status: usuarioPayload.status ?? 'ativo'
              };
              if (usuarioNome) updateUsuario.nome = usuarioNome;
              if (usuarioEmail) updateUsuario.email = usuarioEmail;
              if (usuarioPayload.senha) {
                updateUsuario.senha_hash = await bcrypt.hash(usuarioPayload.senha, 10);
              }

              const { data: usuarioAtualizado, error: usuarioUpdateError } = await supabase
                .from('usuarios')
                .update(updateUsuario)
                .eq('codigo', usuarioVinculado.codigo)
                .select()
                .single();
              if (usuarioUpdateError) {
                console.error('Erro ao atualizar usuário vinculado:', usuarioUpdateError);
                return NextResponse.json({ error: 'Erro ao atualizar usuário vinculado' }, { status: 500 });
              }
              codigoUsuarioVinculado = usuarioAtualizado?.codigo ?? usuarioVinculado.codigo;
            } else {
              // Criar novo usuário vinculado se email e senha presentes
              if (!usuarioEmail || !usuarioPayload.senha) {
                return NextResponse.json({ error: 'Para criar usuário vinculado, informe email e senha' }, { status: 400 });
              }
              // Checar se email já existe
              const { data: usuarioExistente } = await supabase
                .from('usuarios')
                .select('codigo')
                .eq('email', usuarioEmail)
                .maybeSingle();
              if (usuarioExistente) {
                codigoUsuarioVinculado = usuarioExistente.codigo;
              } else {
                const senhaHash = await bcrypt.hash(usuarioPayload.senha, 10);
                const { data: usuarioInsert, error: usuarioInsertError } = await supabase
                  .from('usuarios')
                  .insert({
                    nome: usuarioNome || nome,
                    email: usuarioEmail,
                    senha_hash: senhaHash,
                    codigo_tipo_usuario: tipoEntregadorData.codigo,
                    codigo_estabelecimento: codigoDoEstabelecimento,
                    status: usuarioPayload.status ?? 'ativo'
              })
              .select()
              .single();
            if (usuarioInsertError) {
              console.error('Erro ao criar usuário vinculado:', usuarioInsertError);
              return NextResponse.json({ error: 'Erro ao criar usuário vinculado' }, { status: 500 });
            }
            codigoUsuarioVinculado = usuarioInsert.codigo;
          }
        }
      } catch (userErr: any) {
        return NextResponse.json({ error: userErr?.message || 'Erro ao processar usuário vinculado' }, { status: 400 });
      }
    }

    // Atualizar o entregador
    const { data: entregadorAtualizado, error: updateError } = await supabase
      .from('entregadores')
      .update({
        nome,
        sobrenome,
        email,
        categoria_habilitacao,
        tipo_veiculo,
        observacao,
        status,
        data_ultima_alteracao: new Date().toISOString()
      })
      .eq('codigo', codigo)
      .select()
      .single();

    if (updateError) {
      console.error('Erro ao atualizar entregador:', updateError);
      return NextResponse.json(
        { error: 'Erro interno do servidor ao atualizar entregador' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: 'Entregador atualizado com sucesso',
      entregador: entregadorAtualizado
    });

  } catch (error) {
    console.error('Erro na API de entregadores (PUT):', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const codigo = searchParams.get('codigo');

    if (!codigo) {
      return NextResponse.json(
        { error: 'Código do entregador é obrigatório' },
        { status: 400 }
      );
    }

    // Verificar se o entregador existe
    const { data: entregadorExistente, error: entregadorError } = await supabase
      .from('entregadores')
      .select('codigo')
      .eq('codigo', codigo)
      .single();

    if (entregadorError || !entregadorExistente) {
      return NextResponse.json(
        { error: 'Entregador não encontrado' },
        { status: 404 }
      );
    }

    // Deletar o entregador
    const { error: deleteError } = await supabase
      .from('entregadores')
      .delete()
      .eq('codigo', codigo);

    if (deleteError) {
      console.error('Erro ao deletar entregador:', deleteError);
      return NextResponse.json(
        { error: 'Erro interno do servidor ao deletar entregador' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: 'Entregador deletado com sucesso'
    });

  } catch (error) {
    console.error('Erro na API de entregadores (DELETE):', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}