import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import bcrypt from 'bcryptjs';

// GET - Listar estabelecimentos
export async function GET(request: NextRequest) {
  try {
    console.log('=== LISTANDO ESTABELECIMENTOS ===');
    
    // Buscar todos os estabelecimentos com todos os campos necessários
    // Ordenados por data de criação (mais recente primeiro)
    const { data, error } = await supabaseAdmin
      .from('estabelecimentos')
      .select(`
        codigo,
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
        data_criacao,
        data_ultima_alteracao
      `)
      .order('data_criacao', { ascending: false }); // Mais recente primeiro

    console.log('Dados retornados:', data);
    console.log('Erro (se houver):', error);

    if (error) {
      console.error('Erro ao buscar estabelecimentos:', error);
      return NextResponse.json({
        success: false,
        message: 'Erro ao buscar estabelecimentos',
        error: error.message,
        details: error
      }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      data: data || [],
      message: 'Estabelecimentos carregados com sucesso'
    });

  } catch (error) {
    console.error('Erro capturado:', error);
    return NextResponse.json({
      success: false,
      message: 'Erro interno do servidor',
      error: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}

// POST - Criar novo estabelecimento
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log('Dados recebidos na API:', body);
    
    const {
      tipo_estabelecimento,
      nome,
      cnpj,
      cep,
      endereco,
      numero,
      bairro,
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
      // Dados do usuário administrador
      usuario_nome,
      usuario_sobrenome,
      usuario_email,
      usuario_whatsapp,
      usuario_senha
    } = body;

    // Validação de campos obrigatórios
    if (!tipo_estabelecimento || !nome || !cnpj || !uf) {
      console.log('Campos obrigatórios faltando:', { tipo_estabelecimento, nome, cnpj, uf });
      return NextResponse.json({
        success: false,
        message: 'Campos obrigatórios: tipo_estabelecimento, nome, cnpj, uf'
      }, { status: 400 });
    }

    // Validação dos campos do usuário administrador
    if (!usuario_nome || !usuario_email || !usuario_senha) {
      return NextResponse.json({
        success: false,
        message: 'Dados do usuário administrador são obrigatórios: nome, email e senha'
      }, { status: 400 });
    }

    // Validação do email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(usuario_email)) {
      return NextResponse.json({
        success: false,
        message: 'Email inválido'
      }, { status: 400 });
    }

    // Validação da senha
    if (usuario_senha.length < 6) {
      return NextResponse.json({
        success: false,
        message: 'Senha deve ter pelo menos 6 caracteres'
      }, { status: 400 });
    }

    // Validação do tipo de estabelecimento
    const tiposValidos = [
      'hamburgueria', 'restaurante', 'acaiteria', 'espetaria', 
      'lanchonetes', 'marmitaria', 'confeitaria', 'outros'
    ];
    
    if (!tiposValidos.includes(tipo_estabelecimento)) {
      return NextResponse.json({
        success: false,
        message: 'Tipo de estabelecimento inválido'
      }, { status: 400 });
    }

    // Validação da UF
    const ufsValidas = [
      'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA',
      'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN',
      'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
    ];
    
    if (!ufsValidas.includes(uf)) {
      return NextResponse.json({
        success: false,
        message: 'UF inválida'
      }, { status: 400 });
    }

    // Validação básica do CNPJ (apenas formato)
    const cnpjLimpo = cnpj.replace(/[^\d]/g, '');
    if (cnpjLimpo.length !== 14) {
      return NextResponse.json({
        success: false,
        message: 'CNPJ deve ter 14 dígitos'
      }, { status: 400 });
    }

    // Verificar se CNPJ já existe
    const { data: cnpjExistente } = await supabaseAdmin
      .from('estabelecimentos')
      .select('codigo')
      .eq('cnpj', cnpj)
      .single();

    if (cnpjExistente) {
      return NextResponse.json({
        success: false,
        message: 'CNPJ já cadastrado'
      }, { status: 400 });
    }

    // Verificar se email já existe
    const { data: emailExistente } = await supabaseAdmin
      .from('usuarios')
      .select('id')
      .eq('email', usuario_email)
      .single();

    if (emailExistente) {
      return NextResponse.json({
        success: false,
        message: 'Email já cadastrado'
      }, { status: 409 });
    }

    // Preparar dados para inserção
    const dadosEstabelecimento = {
      tipo_estabelecimento,
      nome,
      cnpj,
      cep: cep || null,
      endereco: endereco || null,
      numero: numero || null,
      bairro: bairro || null,
      cidade: cidade || null,
      uf,
      complemento: complemento || null,
      telefone: telefone || null,
      email: email || null,
      nome_proprietario: nome_proprietario || null,
      whatsapp_proprietario: whatsapp_proprietario || null,
      whatsapp_cozinha: whatsapp_cozinha || null,
      nome_atendente_ia: nome_atendente_ia || null,
      whatsapp_atendente_ia: whatsapp_atendente_ia || null,
      instance: instance || null,
      serverurl: serverurl || null,
      apikey: apikey || null
    };

    // Inserir no banco de dados
    const { data, error } = await supabaseAdmin
      .from('estabelecimentos')
      .insert([dadosEstabelecimento])
      .select()
      .single();

    if (error) {
      console.error('Erro ao inserir estabelecimento:', error);
      
      // Tratar erros específicos do banco
      if (error.code === '23505') { // Violação de constraint única
        return NextResponse.json({
          success: false,
          message: 'CNPJ já cadastrado'
        }, { status: 409 });
      }
      
      return NextResponse.json({
        success: false,
        message: 'Erro ao cadastrar estabelecimento',
        error: error.message
      }, { status: 500 });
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

    // Primeiro, criar usuário no Supabase Auth
    console.log('Criando usuário no Supabase Auth para estabelecimento');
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
      
      // Se falhou ao criar usuário no Auth, remover o estabelecimento criado
      await supabaseAdmin
        .from('estabelecimentos')
        .delete()
        .eq('codigo', data.codigo);
      
      // Verificar se é erro de email já existente
      if (authError?.message?.includes('already been registered') || authError?.code === 'email_exists') {
        return NextResponse.json({
          success: false,
          message: 'Este email já está cadastrado no sistema'
        }, { status: 400 });
      }
      
      return NextResponse.json({
        success: false,
        message: 'Erro ao criar conta de autenticação',
        error: authError?.message
      }, { status: 500 });
    }

    console.log('Usuário criado no Supabase Auth:', authUser.user.id);

    // Criar usuário administrador após estabelecimento ser criado com sucesso
    const senhaHash = await bcrypt.hash(usuario_senha, 10);
    
    const dadosUsuario = {
      auth_user_id: authUser.user.id, // ID do usuário do Supabase Auth
      nome: usuario_nome,
      sobrenome: null, // Campo opcional
      email: usuario_email,
      whatsapp: usuario_whatsapp || null,
      senha_hash: senhaHash,
      codigo_estabelecimento: data.codigo,
      codigo_tipo_usuario: tipoEstabelecimento.codigo,
      status: 'ativo'
    };

    const { data: usuarioCriado, error: errorUsuario } = await supabaseAdmin
      .from('usuarios')
      .insert([dadosUsuario])
      .select()
      .single();

    if (errorUsuario) {
      console.error('Erro ao criar usuário:', errorUsuario);
      
      // Se falhou ao criar usuário, remover o estabelecimento criado e o usuário do Auth
      await supabaseAdmin
        .from('estabelecimentos')
        .delete()
        .eq('codigo', data.codigo);
      
      // Remover usuário do Supabase Auth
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

    return NextResponse.json({
      success: true,
      message: 'Estabelecimento e usuário administrador cadastrados com sucesso',
      estabelecimento: data,
      usuario: {
        id: usuarioCriado.id,
        nome: usuarioCriado.nome,
        email: usuarioCriado.email
      }
    }, { status: 201 });

  } catch (error) {
    console.error('Erro inesperado:', error);
    return NextResponse.json({
      success: false,
      message: 'Erro interno do servidor'
    }, { status: 500 });
  }
}