import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { supabase } from '@/lib/supabase';
import { verificarAutenticacao } from '@/lib/auth-utils';

// GET - Listar contas a receber
export async function GET(request: NextRequest) {
  try {
    const authResult = await verificarAutenticacao(request);
    if (!authResult.isAuthenticated || !authResult.usuario) {
      return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
    }
    const usuario = authResult.usuario;

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const dataInicio = searchParams.get('data_inicio');
    const dataFim = searchParams.get('data_fim');

    let query = supabase
      .from('contas_receber')
      .select('*')
      .eq('codigo_do_estabelecimento', usuario.codigo_do_estabelecimento);

    if (status && status !== 'todos') {
      query = query.eq('status', status);
    }

    if (dataInicio && dataFim) {
      query = query.gte('data_vencimento', dataInicio).lte('data_vencimento', dataFim);
    }

    const { data, error } = await query.order('data_vencimento', { ascending: false });

    if (error) {
      console.error('Erro ao buscar contas a receber:', error);
      return NextResponse.json({ erro: 'Erro ao buscar contas a receber' }, { status: 500 });
    }

    return NextResponse.json(data || []);
  } catch (error) {
    console.error('Erro ao processar requisição:', error);
    return NextResponse.json({ erro: 'Erro interno do servidor' }, { status: 500 });
  }
}

// POST - Criar nova conta a receber
export async function POST(request: NextRequest) {
  try {
    const authResult = await verificarAutenticacao(request);
    if (!authResult.isAuthenticated || !authResult.usuario) {
      return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
    }
    const usuario = authResult.usuario;
    
    const tiposPermitidos = ['administrador', 'gerente', 'estabelecimento'];
    if (!tiposPermitidos.includes(usuario.tipo)) {
      return NextResponse.json({ erro: 'Sem permissão para cadastrar contas a receber' }, { status: 403 });
    }
    
    const dados = await request.json();
    
    if (!dados.descricao || !dados.valor || !dados.data_vencimento) {
      return NextResponse.json({ erro: 'Campos obrigatórios não preenchidos' }, { status: 400 });
    }
    
    const novaConta = {
      codigo: uuidv4(),
      codigo_do_estabelecimento: usuario.codigo_do_estabelecimento,
      descricao: dados.descricao,
      valor: dados.valor,
      data_vencimento: dados.data_vencimento,
      data_recebimento: dados.data_recebimento || null,
      status: dados.status || 'pendente',
      forma_recebimento: dados.forma_recebimento || null,
      observacao: dados.observacao || null,
      comprovante_url: dados.comprovante_url || null
    };
    
    const { data, error } = await supabase
      .from('contas_receber')
      .insert(novaConta)
      .select();
    
    if (error) {
      console.error('Erro ao cadastrar conta a receber:', error);
      return NextResponse.json({ erro: 'Erro ao cadastrar conta a receber' }, { status: 500 });
    }
    
    return NextResponse.json(data[0], { status: 201 });
  } catch (error) {
    console.error('Erro ao processar requisição:', error);
    return NextResponse.json({ erro: 'Erro interno do servidor' }, { status: 500 });
  }
}

// PUT - Atualizar conta a receber
export async function PUT(request: NextRequest) {
  try {
    const authResult = await verificarAutenticacao(request);
    if (!authResult.isAuthenticated || !authResult.usuario) {
      return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
    }
    const usuario = authResult.usuario;
    
    const tiposPermitidos = ['administrador', 'gerente', 'estabelecimento'];
    if (!tiposPermitidos.includes(usuario.tipo)) {
      return NextResponse.json({ erro: 'Sem permissão para atualizar contas a receber' }, { status: 403 });
    }
    
    const dados = await request.json();
    
    if (!dados.codigo) {
      return NextResponse.json({ erro: 'Código da conta é obrigatório' }, { status: 400 });
    }
    
    // Buscar conta existente
    const { data: contaExistente, error: errorBusca } = await supabase
      .from('contas_receber')
      .select('*')
      .eq('codigo', dados.codigo)
      .eq('codigo_do_estabelecimento', usuario.codigo_do_estabelecimento)
      .single();
    
    if (errorBusca || !contaExistente) {
      return NextResponse.json({ erro: 'Conta a receber não encontrada' }, { status: 404 });
    }
    
    const contaAtualizada = {
      descricao: dados.descricao || contaExistente.descricao,
      valor: dados.valor || contaExistente.valor,
      data_vencimento: dados.data_vencimento || contaExistente.data_vencimento,
      data_recebimento: dados.data_recebimento || contaExistente.data_recebimento,
      status: dados.status || contaExistente.status,
      forma_recebimento: dados.forma_recebimento || contaExistente.forma_recebimento,
      observacao: dados.observacao || contaExistente.observacao,
      comprovante_url: dados.comprovante_url || contaExistente.comprovante_url,
      data_atualizacao: new Date().toISOString()
    };
    
    const { data, error } = await supabase
      .from('contas_receber')
      .update(contaAtualizada)
      .eq('codigo', dados.codigo)
      .select();
    
    if (error) {
      console.error('Erro ao atualizar conta a receber:', error);
      return NextResponse.json({ erro: 'Erro ao atualizar conta a receber' }, { status: 500 });
    }
    
    return NextResponse.json(data[0]);
  } catch (error) {
    console.error('Erro ao processar requisição:', error);
    return NextResponse.json({ erro: 'Erro interno do servidor' }, { status: 500 });
  }
}

// DELETE - Excluir conta a receber
export async function DELETE(request: NextRequest) {
  try {
    const authResult = await verificarAutenticacao(request);
    if (!authResult.isAuthenticated || !authResult.usuario) {
      return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
    }
    const usuario = authResult.usuario;
    
    const tiposPermitidos = ['administrador', 'gerente'];
    if (!tiposPermitidos.includes(usuario.tipo)) {
      return NextResponse.json({ erro: 'Sem permissão para excluir contas a receber' }, { status: 403 });
    }
    
    const { searchParams } = new URL(request.url);
    const codigo = searchParams.get('codigo');
    
    if (!codigo) {
      return NextResponse.json({ erro: 'Código da conta é obrigatório' }, { status: 400 });
    }
    
    const { error } = await supabase
      .from('contas_receber')
      .delete()
      .eq('codigo', codigo)
      .eq('codigo_do_estabelecimento', usuario.codigo_do_estabelecimento);
    
    if (error) {
      console.error('Erro ao excluir conta a receber:', error);
      return NextResponse.json({ erro: 'Erro ao excluir conta a receber' }, { status: 500 });
    }
    
    return NextResponse.json({ mensagem: 'Conta a receber excluída com sucesso' });
  } catch (error) {
    console.error('Erro ao processar requisição:', error);
    return NextResponse.json({ erro: 'Erro interno do servidor' }, { status: 500 });
  }
}