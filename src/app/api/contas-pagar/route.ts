import { NextRequest, NextResponse } from 'next/server';
import { verificarAutenticacao } from '@/lib/auth-utils';
import { supabaseAdmin as supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    const authResult = await verificarAutenticacao(request);
    if (!authResult.isAuthenticated || !authResult.usuario) {
      return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
    }
    const usuario = authResult.usuario;

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status');
    const dataInicio = searchParams.get('data_inicio');
    const dataFim = searchParams.get('data_fim');
    
    let query = supabase.from('contas_pagar').select('*');
    
    if (usuario.tipo !== 'administrador') {
      query = query.eq('codigo_do_estabelecimento', usuario.codigo_estabelecimento);
    }
    
    if (status) {
      query = query.eq('status', status);
    }
    
    if (dataInicio && dataFim) {
      query = query.gte('data_vencimento', dataInicio).lte('data_vencimento', dataFim);
    }
    
    const { data, error } = await query.order('data_vencimento', { ascending: true });
    
    if (error) {
      console.error('Erro ao buscar contas a pagar:', error);
      return NextResponse.json({ erro: 'Erro ao buscar contas a pagar' }, { status: 500 });
    }
    
    return NextResponse.json(data);
  } catch (error) {
    console.error('Erro ao processar requisição:', error);
    return NextResponse.json({ erro: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const authResult = await verificarAutenticacao(request);
    if (!authResult.isAuthenticated || !authResult.usuario) {
      return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
    }
    const usuario = authResult.usuario;
    
    const tiposPermitidos = ['administrador', 'gerente', 'estabelecimento'];
    if (!tiposPermitidos.includes(usuario.tipo)) {
      return NextResponse.json({ erro: 'Sem permissão para cadastrar contas a pagar' }, { status: 403 });
    }
    
    const dados = await request.json();
    
    console.log('POST /contas-pagar dados recebidos:', dados);
    
    if (!dados.descricao || !dados.valor || !dados.data_vencimento) {
      return NextResponse.json({ erro: 'Campos obrigatórios não preenchidos' }, { status: 400 });
    }
    
    const novaConta = {
      codigo_do_estabelecimento: usuario.codigo_estabelecimento,
      descricao: dados.descricao,
      valor: dados.valor,
      data_vencimento: dados.data_vencimento,
      data_pagamento: dados.data_pagamento || null
    };
    
    console.log('POST /contas-pagar novaConta a inserir:', novaConta);
    
    const { data, error } = await supabase
      .from('contas_pagar')
      .insert(novaConta)
      .select();
    
    if (error) {
      console.error('Erro ao cadastrar conta a pagar:', error);
      return NextResponse.json({ erro: 'Erro ao cadastrar conta a pagar' }, { status: 500 });
    }
    
    return NextResponse.json(data[0], { status: 201 });
  } catch (error) {
    console.error('Erro ao processar requisição:', error);
    return NextResponse.json({ erro: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const authResult = await verificarAutenticacao(request);
    if (!authResult.isAuthenticated || !authResult.usuario) {
      return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
    }
    const usuario = authResult.usuario;
    
    const tiposPermitidos = ['administrador', 'gerente', 'estabelecimento'];
    if (!tiposPermitidos.includes(usuario.tipo)) {
      return NextResponse.json({ erro: 'Sem permissão para atualizar contas a pagar' }, { status: 403 });
    }
    
    const dados = await request.json();
    
    if (!dados.codigo) {
      return NextResponse.json({ erro: 'Código da conta não informado' }, { status: 400 });
    }
    
    const { data: contaExistente, error: erroConsulta } = await supabase
      .from('contas_pagar')
      .select('*')
      .eq('codigo', dados.codigo)
      .single();
    
    if (erroConsulta || !contaExistente) {
      return NextResponse.json({ erro: 'Conta a pagar não encontrada' }, { status: 404 });
    }
    
    if (usuario.tipo !== 'administrador' && 
        contaExistente.codigo_do_estabelecimento !== usuario.codigo_estabelecimento) {
      return NextResponse.json({ erro: 'Sem permissão para editar esta conta' }, { status: 403 });
    }
    
    const contaAtualizada = {
      descricao: dados.descricao || contaExistente.descricao,
      valor: dados.valor || contaExistente.valor,
      data_vencimento: dados.data_vencimento || contaExistente.data_vencimento,
      data_pagamento: dados.data_pagamento || contaExistente.data_pagamento,
      data_atualizacao: new Date().toISOString()
    };
    
    const { data, error } = await supabase
      .from('contas_pagar')
      .update(contaAtualizada)
      .eq('codigo', dados.codigo)
      .select();
    
    if (error) {
      console.error('Erro ao atualizar conta a pagar:', error);
      return NextResponse.json({ erro: 'Erro ao atualizar conta a pagar' }, { status: 500 });
    }
    
    return NextResponse.json(data[0]);
  } catch (error) {
    console.error('Erro ao processar requisição:', error);
    return NextResponse.json({ erro: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const authResult = await verificarAutenticacao(request);
    if (!authResult.isAuthenticated || !authResult.usuario) {
      return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
    }
    const usuario = authResult.usuario;
    
    const tiposPermitidos = ['administrador', 'gerente', 'estabelecimento'];
    if (!tiposPermitidos.includes(usuario.tipo)) {
      return NextResponse.json({ erro: 'Sem permissão para excluir contas a pagar' }, { status: 403 });
    }
    
    const searchParams = request.nextUrl.searchParams;
    const codigo = searchParams.get('codigo');
    
    if (!codigo) {
      return NextResponse.json({ erro: 'Código da conta não informado' }, { status: 400 });
    }
    
    const { data: contaExistente, error: erroConsulta } = await supabase
      .from('contas_pagar')
      .select('*')
      .eq('codigo', codigo)
      .single();
    
    if (erroConsulta || !contaExistente) {
      return NextResponse.json({ erro: 'Conta a pagar não encontrada' }, { status: 404 });
    }
    
    if (usuario.tipo !== 'administrador' && 
        contaExistente.codigo_do_estabelecimento !== usuario.codigo_estabelecimento) {
      return NextResponse.json({ erro: 'Sem permissão para excluir esta conta' }, { status: 403 });
    }
    
    const { error } = await supabase
      .from('contas_pagar')
      .delete()
      .eq('codigo', codigo);
    
    if (error) {
      console.error('Erro ao excluir conta a pagar:', error);
      return NextResponse.json({ erro: 'Erro ao excluir conta a pagar' }, { status: 500 });
    }
    
    return NextResponse.json({ mensagem: 'Conta a pagar excluída com sucesso' });
  } catch (error) {
    console.error('Erro ao processar requisição:', error);
    return NextResponse.json({ erro: 'Erro interno do servidor' }, { status: 500 });
  }
}