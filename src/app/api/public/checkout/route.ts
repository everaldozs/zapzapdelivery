import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';

function toSlug(str: string) {
  return (str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .trim()
    .replace(/\s+/g, '');
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      codigo_estabelecimento,
      cliente,
      itens,
      forma_de_pagamento,
      forma_de_entrega,
      valor_entrega,
      observacao
    } = body || {};

    if (!codigo_estabelecimento) {
      return NextResponse.json({ success: false, message: 'Estabelecimento não informado' }, { status: 400 });
    }
    if (!cliente || !cliente.email || !cliente.nome) {
      return NextResponse.json({ success: false, message: 'Dados do cliente incompletos (nome e email são obrigatórios)' }, { status: 400 });
    }
    if (!Array.isArray(itens) || itens.length === 0) {
      return NextResponse.json({ success: false, message: 'Carrinho vazio. Adicione itens ao pedido.' }, { status: 400 });
    }

    const email = String(cliente.email).toLowerCase().trim();
    const senhaPadrao = '123456';

    const { data: tipoCliente, error: tipoError } = await supabaseAdmin
      .from('tipos_usuarios')
      .select('codigo, tipo')
      .eq('tipo', 'cliente')
      .single();
    if (tipoError || !tipoCliente) {
      return NextResponse.json({ success: false, message: 'Tipo de usuário "cliente" não configurado' }, { status: 500 });
    }

    const { data: usuarioExistente } = await supabaseAdmin
      .from('usuarios')
      .select('codigo, email, codigo_estabelecimento')
      .eq('email', email)
      .single();

    let usuarioCriado: any = null;
    let clienteRegistro: any = null;
    let usuarioJaExistente = !!usuarioExistente;

    // Buscar cliente existente por CPF (prioritário) e fallback por email
    let clienteExistente: any = null;
    const cpfLimpo = cliente?.cpf ? String(cliente.cpf).replace(/\D/g, '') : null;
    const cpfValido = !!cpfLimpo && cpfLimpo.length === 11;
    // Verificar existência da coluna cpf
    let cpfExisteNaTabela_check = true;
    try {
      const { error: errCpfCheck } = await supabaseAdmin.from('clientes').select('cpf').limit(1);
      if (errCpfCheck) {
        const msg = (errCpfCheck.message || '').toLowerCase();
        if (msg.includes('column') && (msg.includes('does not exist') || msg.includes('não existe'))) {
          cpfExisteNaTabela_check = false;
        }
      }
    } catch {}
    if (cpfValido && cpfExisteNaTabela_check) {
      try {
        const { data: clientesByCpf, error: errCliCpf } = await supabaseAdmin
          .from('clientes')
          .select('codigo, nome, sobrenome, email, telefone, cpf')
          .eq('cpf', cpfLimpo)
          .limit(1);
        if (!errCliCpf && Array.isArray(clientesByCpf) && clientesByCpf.length > 0) {
          clienteExistente = clientesByCpf[0];
        }
      } catch {}
    }
    if (!clienteExistente) {
      try {
        const { data: clientesByEmail, error: errCliEmail } = await supabaseAdmin
          .from('clientes')
          .select('codigo, nome, sobrenome, email, telefone')
          .eq('email', email)
          .limit(1);
        if (!errCliEmail && Array.isArray(clientesByEmail) && clientesByEmail.length > 0) {
          clienteExistente = clientesByEmail[0];
        }
      } catch {}
    }

    if (!usuarioExistente) {
      const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email,
        password: senhaPadrao,
        email_confirm: true,
        user_metadata: {
          nome: cliente.nome?.trim() || '',
          sobrenome: cliente.sobrenome?.trim() || null
        }
      });
      if (authError || !authUser?.user) {
        return NextResponse.json({ success: false, message: 'Erro ao criar usuário de autenticação' }, { status: 500 });
      }

      const senhaHash = await bcrypt.hash(senhaPadrao, 12);

      const dadosUsuario = {
        auth_user_id: authUser.user.id,
        nome: (cliente.nome || '').trim(),
        sobrenome: cliente.sobrenome?.trim() || null,
        email,
        whatsapp: cliente.telefone?.trim() || null,
        senha_hash: senhaHash,
        codigo_tipo_usuario: tipoCliente.codigo,
        codigo_estabelecimento,
        status: 'ativo'
      };

      const { data: novoUsuario, error: erroUsuario } = await supabaseAdmin
        .from('usuarios')
        .insert([dadosUsuario])
        .select('*')
        .single();

      if (erroUsuario || !novoUsuario) {
        try { await supabaseAdmin.auth.admin.deleteUser(authUser.user.id); } catch {}
        return NextResponse.json({ success: false, message: 'Erro ao salvar usuário' }, { status: 500 });
      }
      usuarioCriado = novoUsuario;
    }

    if (!clienteExistente) {
      // Verificar existência de colunas para evitar erro ao salvar cliente
      let cpfExisteNaTabela = true;
      let codEstabExisteNaTabela = true;
      try {
        const { error: errCpf } = await supabaseAdmin.from('clientes').select('cpf').limit(1);
        if (errCpf) {
          const msg = (errCpf.message || '').toLowerCase();
          if (msg.includes('column') && (msg.includes('does not exist') || msg.includes('não existe'))) {
            cpfExisteNaTabela = false;
          }
        }
      } catch {}
      try {
        const { error: errCodEstab } = await supabaseAdmin.from('clientes').select('codigo_estabelecimento').limit(1);
        if (errCodEstab) {
          const msg = (errCodEstab.message || '').toLowerCase();
          if (msg.includes('column') && (msg.includes('does not exist') || msg.includes('não existe'))) {
            codEstabExisteNaTabela = false;
          }
        }
      } catch {}

      const payloadCliente: any = {
        codigo: randomUUID(),
        nome: (cliente.nome || '').trim(),
        sobrenome: cliente.sobrenome?.trim() || null,
        telefone: cliente.telefone?.trim() || null,
        email
      };
      if (codEstabExisteNaTabela) {
        payloadCliente.codigo_estabelecimento = codigo_estabelecimento;
      }
      if (cpfExisteNaTabela && cpfValido) {
        payloadCliente.cpf = cpfLimpo;
      }

      const { data: novoCliente, error: erroCliente } = await supabaseAdmin
        .from('clientes')
        .insert([payloadCliente])
        .select('*')
        .single();
      if (erroCliente || !novoCliente) {
        console.error('[public/checkout] Erro ao salvar cliente:', erroCliente);
        return NextResponse.json({ success: false, message: 'Erro ao salvar cliente', error_detail: (erroCliente && (erroCliente.message || erroCliente.details || erroCliente.hint)) || null }, { status: 500 });
      }
      clienteRegistro = novoCliente;
    }

    // Inserir endereços (apenas válidos) para o cliente já existente ou recém-criado
    const codigoClienteDestino = (clienteExistente?.codigo) || (clienteRegistro?.codigo);
    const endPrincipal = Array.isArray(cliente.enderecos) ? cliente.enderecos.find((e: any) => e.principal) : null;
    const enderecosParaInserir = (Array.isArray(cliente.enderecos) ? cliente.enderecos : [])
      .filter((e: any) => !!(e.endereco && String(e.endereco).trim() !== ''))
      .map((e: any) => ({
        codigo_cliente: codigoClienteDestino,
        endereco: (e.endereco || '').trim(),
        numero: e.numero?.trim() || null,
        bairro: e.bairro?.trim() || null,
        cidade: e.cidade?.trim() || null,
        uf: e.uf || null,
        cep: e.cep ? String(e.cep).replace(/\D/g, '') : null,
        complemento: e.complemento?.trim() || null,
        principal: e.principal === true || (!!endPrincipal ? e === endPrincipal : false)
      }));
    if (enderecosParaInserir.length > 0 && codigoClienteDestino) {
      const { error: erroEnd } = await supabaseAdmin.from('clientes_enderecos').insert(enderecosParaInserir);
      if (erroEnd) {
        return NextResponse.json({ success: false, message: 'Erro ao salvar endereço do cliente', error_detail: (erroEnd && (erroEnd.message || erroEnd.details || erroEnd.hint)) || null }, { status: 500 });
      }
    }

    const codigoCliente = (clienteExistente?.codigo) || (clienteRegistro?.codigo);
    if (!codigoCliente) {
      return NextResponse.json({ success: false, message: 'Falha ao determinar cadastro do cliente' }, { status: 500 });
    }

    const anoAtual = new Date().getFullYear().toString();
    const { data: ultimoPedido } = await supabaseAdmin
      .from('pedidos')
      .select('numero_do_pedido')
      .eq('codigo_do_estabelecimento', codigo_estabelecimento)
      .like('numero_do_pedido', `${anoAtual}%`)
      .order('numero_do_pedido', { ascending: false })
      .limit(1);

    let proximoNumero = 1;
    if (ultimoPedido && ultimoPedido.length > 0) {
      const ultimoNumero = ultimoPedido[0].numero_do_pedido;
      const sufixo = ultimoNumero.substring(4);
      const parsed = parseInt(sufixo, 10);
      if (!isNaN(parsed)) proximoNumero = parsed + 1;
    }
    if (proximoNumero === 1) {
      proximoNumero = Math.floor(Math.random() * 9000) + 1000;
    }
    const numero_do_pedido = anoAtual + proximoNumero.toString().padStart(4, '0');

    const totalItens = itens.reduce((acc: number, i: any) => acc + (Number(i.preco_unitario || 0) * Number(i.quantidade || 0)), 0);
    const totalPedido = totalItens + (Number(valor_entrega || 0));

    const pedidoData = {
      codigo_do_estabelecimento: codigo_estabelecimento,
      codigo_do_cliente: codigoCliente,
      numero_do_pedido,
      status: 'pedido_confirmado',
      forma_de_pagamento: forma_de_pagamento || null,
      forma_de_entrega: forma_de_entrega || null,
      valor_entrega: Number(valor_entrega || 0),
      observacao: observacao || null,
      total_do_pedido: totalPedido
    };

    const { data: pedidoCriado, error: erroPedido } = await supabaseAdmin
      .from('pedidos')
      .insert([pedidoData])
      .select('*')
      .single();
    if (erroPedido || !pedidoCriado) {
      return NextResponse.json({ success: false, message: 'Erro ao criar pedido' }, { status: 500 });
    }

    // Buscar códigos de produtos existentes para evitar violação de FK
    const codigosProdutos = itens
      .map((i: any) => i.codigo_produto)
      .filter((c: any) => typeof c === 'string' && c.trim() !== '');

    let produtosExistentesSet = new Set<string>();
    if (codigosProdutos.length > 0) {
      const { data: produtosExistentes, error: errProdutos } = await supabaseAdmin
        .from('produtos')
        .select('codigo')
        .in('codigo', codigosProdutos);
      if (!errProdutos && Array.isArray(produtosExistentes)) {
        produtosExistentesSet = new Set<string>(produtosExistentes.map((p: any) => p.codigo));
      }
    }

    // Inserir itens apenas com colunas existentes na tabela itens_pedido
    const itensInsert = itens.map((item: any) => ({
      codigo_pedido: pedidoCriado.codigo,
      codigo_produto: produtosExistentesSet.has(item.codigo_produto) ? item.codigo_produto : null,
      quantidade: Number(item.quantidade || 0),
      preco_unitario: Number(item.preco_unitario || 0)
    }));

    const { error: erroItens } = await supabaseAdmin
      .from('itens_pedido')
      .insert(itensInsert);
    if (erroItens) {
      console.error('[public/checkout] erro ao criar itens:', erroItens);
      await supabaseAdmin.from('pedidos').delete().eq('codigo', pedidoCriado.codigo);
      return NextResponse.json({ success: false, message: 'Erro ao criar itens do pedido' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: 'Pedido criado com sucesso',
      pedido: pedidoCriado,
      itens: itens.map((item: any) => ({
        codigo_produto: item.codigo_produto,
        quantidade: Number(item.quantidade || 0),
        preco_unitario: Number(item.preco_unitario || 0),
        subtotal: Number(item.quantidade || 0) * Number(item.preco_unitario || 0)
      })),
      cliente: clienteExistente || clienteRegistro,
      usuario: usuarioCriado || usuarioExistente || null,
      usuario_ja_existente: usuarioJaExistente,
      login_padrao: usuarioJaExistente ? null : { email, senha: senhaPadrao }
    }, { status: 201 });
  } catch (error) {
    console.error('[public/checkout] erro inesperado:', error);
    return NextResponse.json({ success: false, message: 'Erro interno do servidor' }, { status: 500 });
  }
}
