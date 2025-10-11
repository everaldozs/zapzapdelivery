import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient();
    const { searchParams } = new URL(request.url);
    const codigo = searchParams.get('codigo');

    if (codigo) {
      // Buscar fornecedor específico
      const { data, error } = await supabase
        .from('fornecedores')
        .select('*')
        .eq('codigo', codigo)
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 404 });
      }

      return NextResponse.json(data);
    } else {
      // Listar todos os fornecedores
      const { data, error } = await supabase
        .from('fornecedores')
        .select('*')
        .order('nome');

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      return NextResponse.json(data || []);
    }
  } catch (error) {
    console.error('Erro na API de fornecedores (GET):', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient();
    const body = await request.json();

    // Validação básica dos campos obrigatórios
    if (!body.codigo || !body.nome || !body.cnpj) {
      return NextResponse.json(
        { error: 'Campos obrigatórios: codigo, nome, cnpj' },
        { status: 400 }
      );
    }

    // Verificar se o código já existe
    const { data: existingFornecedor } = await supabase
      .from('fornecedores')
      .select('codigo')
      .eq('codigo', body.codigo)
      .single();

    if (existingFornecedor) {
      return NextResponse.json(
        { error: 'Já existe um fornecedor com este código' },
        { status: 409 }
      );
    }

    // Inserir novo fornecedor
    const { data, error } = await supabase
      .from('fornecedores')
      .insert([{
        codigo: body.codigo,
        nome: body.nome,
        cnpj: body.cnpj,
        email: body.email || null,
        telefone: body.telefone || null,
        endereco: body.endereco || null,
        cidade: body.cidade || null,
        estado: body.estado || null,
        cep: body.cep || null,
        contato: body.contato || null,
        observacoes: body.observacoes || null,
        ativo: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (error) {
      console.error('Erro ao inserir fornecedor:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    console.error('Erro na API de fornecedores (POST):', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const supabase = createClient();
    const body = await request.json();
    const { searchParams } = new URL(request.url);
    const codigo = searchParams.get('codigo');

    if (!codigo) {
      return NextResponse.json(
        { error: 'Código do fornecedor é obrigatório' },
        { status: 400 }
      );
    }

    // Validação básica dos campos obrigatórios
    if (!body.nome || !body.cnpj) {
      return NextResponse.json(
        { error: 'Campos obrigatórios: nome, cnpj' },
        { status: 400 }
      );
    }

    // Atualizar fornecedor
    const { data, error } = await supabase
      .from('fornecedores')
      .update({
        nome: body.nome,
        cnpj: body.cnpj,
        email: body.email || null,
        telefone: body.telefone || null,
        endereco: body.endereco || null,
        cidade: body.cidade || null,
        estado: body.estado || null,
        cep: body.cep || null,
        contato: body.contato || null,
        observacoes: body.observacoes || null,
        updated_at: new Date().toISOString()
      })
      .eq('codigo', codigo)
      .select()
      .single();

    if (error) {
      console.error('Erro ao atualizar fornecedor:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!data) {
      return NextResponse.json(
        { error: 'Fornecedor não encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Erro na API de fornecedores (PUT):', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = createClient();
    const { searchParams } = new URL(request.url);
    const codigo = searchParams.get('codigo');

    if (!codigo) {
      return NextResponse.json(
        { error: 'Código do fornecedor é obrigatório' },
        { status: 400 }
      );
    }

    // Verificar se o fornecedor existe
    const { data: existingFornecedor } = await supabase
      .from('fornecedores')
      .select('codigo, nome')
      .eq('codigo', codigo)
      .single();

    if (!existingFornecedor) {
      return NextResponse.json(
        { error: 'Fornecedor não encontrado' },
        { status: 404 }
      );
    }

    // Soft delete - marcar como inativo ao invés de deletar
    const { data, error } = await supabase
      .from('fornecedores')
      .update({
        ativo: false,
        updated_at: new Date().toISOString()
      })
      .eq('codigo', codigo)
      .select()
      .single();

    if (error) {
      console.error('Erro ao desativar fornecedor:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      message: `Fornecedor ${existingFornecedor.nome} foi desativado com sucesso`,
      data
    });
  } catch (error) {
    console.error('Erro na API de fornecedores (DELETE):', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}