import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { verificarAutenticacao } from '@/lib/auth-utils';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Utilitário para verificar se uma coluna existe na tabela clientes
async function colunaExisteClientes(coluna: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('clientes')
      .select(coluna)
      .limit(1);
    if (error) {
      const msg = (error.message || '').toLowerCase();
      // Indícios de coluna inexistente
      if (msg.includes('column') && msg.includes('does not exist')) return false;
      if (msg.includes('column') && msg.includes('não existe')) return false;
      // Outros erros: considerar como existente para não bloquear
      return true;
    }
    return true;
  } catch {
    // Em caso de exceção inesperada, não bloquear fluxo
    return true;
  }
}

// Interface para o cliente
interface ClienteData {
  nome: string;
  sobrenome?: string;
  cpf?: string;
  telefone?: string;
  email?: string;
  enderecos?: Array<{
    endereco: string;
    numero?: string | null;
    bairro?: string | null;
    cidade?: string | null;
    uf?: string | null;
    cep?: string | null;
    complemento?: string | null;
    principal?: boolean;
  }>;
}

// GET - Buscar cliente específico
export async function GET(
  request: NextRequest,
  { params }: { params: { codigo: string } }
) {
  try {
    const authResult = await verificarAutenticacao(request);
    if (!authResult.isAuthenticated) {
      return NextResponse.json({ message: 'Não autorizado' }, { status: 401 });
    }

    const { codigo } = params;

    const { data: cliente, error } = await supabase
      .from('clientes')
      .select(`
        *,
        clientes_enderecos(
          endereco,
          numero,
          complemento,
          bairro,
          cidade,
          uf,
          cep,
          principal
        )
      `)
      .eq('codigo', codigo)
      .single();

    if (error) {
      console.error('Erro ao buscar cliente:', error);
      if (error.code === 'PGRST116') {
        return NextResponse.json({ message: 'Cliente não encontrado' }, { status: 404 });
      }
      return NextResponse.json({ message: 'Erro ao buscar cliente' }, { status: 500 });
    }

    return NextResponse.json({ cliente });

  } catch (error) {
    console.error('Erro na API de cliente específico:', error);
    return NextResponse.json({ message: 'Erro interno do servidor' }, { status: 500 });
  }
}

// PUT - Atualizar cliente específico
export async function PUT(
  request: NextRequest,
  { params }: { params: { codigo: string } }
) {
  try {
    const authResult = await verificarAutenticacao(request);
    if (!authResult.isAuthenticated) {
      return NextResponse.json({ message: 'Não autorizado' }, { status: 401 });
    }

    // Verificar se o usuário tem permissão para atualizar clientes
    const tiposPermitidos = ['administrador', 'gerente', 'atendente', 'estabelecimento'];
    if (!tiposPermitidos.includes(authResult.usuario.tipo_usuario)) {
      return NextResponse.json({ message: 'Sem permissão para atualizar clientes' }, { status: 403 });
    }

    const { codigo } = params;
    const clienteData: ClienteData = await request.json();

    // Detectar se a coluna cpf existe
    const cpfExiste = await colunaExisteClientes('cpf');

    // Validações básicas
    if (!clienteData.nome || clienteData.nome.trim().length < 2) {
      return NextResponse.json({ message: 'Nome é obrigatório e deve ter pelo menos 2 caracteres' }, { status: 400 });
    }

    // Verificar se o cliente existe
    const { data: clienteExistente } = await supabase
      .from('clientes')
      .select('codigo')
      .eq('codigo', codigo)
      .single();

    if (!clienteExistente) {
      return NextResponse.json({ message: 'Cliente não encontrado' }, { status: 404 });
    }

    // Verificar se já existe outro cliente com o mesmo email
    if (clienteData.email) {
      const { data: clienteComEmail } = await supabase
        .from('clientes')
        .select('codigo')
        .eq('email', clienteData.email)
        .neq('codigo', codigo)
        .single();

      if (clienteComEmail) {
        return NextResponse.json({ message: 'Já existe outro cliente com este email' }, { status: 400 });
      }
    }

    // Verificar duplicidade de CPF se fornecido e se a coluna existir
    if (cpfExiste && clienteData.cpf) {
      const cpfAtualizado = clienteData.cpf.replace(/\D/g, '');
      const { data: clienteComCpf } = await supabase
        .from('clientes')
        .select('codigo')
        .eq('cpf', cpfAtualizado)
        .neq('codigo', codigo)
        .single();
      if (clienteComCpf) {
        return NextResponse.json({ message: 'Já existe outro cliente com este CPF' }, { status: 400 });
      }
    }

    // Construir payload de atualização
    const payloadUpdate: any = {
      nome: clienteData.nome.trim(),
      sobrenome: clienteData.sobrenome?.trim() || null,
      email: clienteData.email?.trim() || null,
      telefone: clienteData.telefone?.trim() || null
    };
    if (cpfExiste && clienteData.cpf) {
      payloadUpdate.cpf = clienteData.cpf.replace(/\D/g, '');
    }

    // Atualizar o cliente
    const { data: clienteAtualizado, error: erroAtualizar } = await supabase
      .from('clientes')
      .update(payloadUpdate)
      .eq('codigo', codigo)
      .select()
      .single();

    if (erroAtualizar) {
      console.error('Erro ao atualizar cliente:', erroAtualizar);
      return NextResponse.json({ message: 'Erro ao atualizar cliente' }, { status: 500 });
    }

    // Atualizar endereços se fornecidos
    if (clienteData.enderecos && clienteData.enderecos.length > 0) {
      // Primeiro, remover endereços existentes
      await supabase
        .from('clientes_enderecos')
        .delete()
        .eq('codigo_cliente', codigo);

      // Inserir novos endereços
      const enderecosParaInserir = clienteData.enderecos.map(endereco => ({
        codigo_cliente: codigo,
        endereco: endereco.endereco,
        numero: endereco.numero || null,
        complemento: endereco.complemento || null,
        bairro: endereco.bairro || null,
        cidade: endereco.cidade || null,
        uf: endereco.uf || null,
        cep: endereco.cep || null,
        principal: endereco.principal || false
      }));

      const { error: erroEnderecos } = await supabase
        .from('clientes_enderecos')
        .insert(enderecosParaInserir);

      if (erroEnderecos) {
        console.error('Erro ao atualizar endereços:', erroEnderecos);
        // Não retornar erro aqui, pois o cliente foi atualizado com sucesso
      }
    }

    return NextResponse.json({
      message: 'Cliente atualizado com sucesso',
      cliente: clienteAtualizado
    });

  } catch (error) {
    console.error('Erro na atualização de cliente:', error);
    return NextResponse.json({ message: 'Erro interno do servidor' }, { status: 500 });
  }
}

// DELETE - Excluir cliente específico
export async function DELETE(
  request: NextRequest,
  { params }: { params: { codigo: string } }
) {
  try {
    const authResult = await verificarAutenticacao(request);
    if (!authResult.isAuthenticated) {
      return NextResponse.json({ message: 'Não autorizado' }, { status: 401 });
    }

    // Verificar se o usuário tem permissão para excluir clientes
    const tiposPermitidos = ['administrador', 'estabelecimento'];
    if (!tiposPermitidos.includes(authResult.usuario.tipo_usuario)) {
      return NextResponse.json({ message: 'Sem permissão para excluir clientes' }, { status: 403 });
    }

    const { codigo } = params;

    // Verificar se o cliente existe
    const { data: clienteExistente } = await supabase
      .from('clientes')
      .select('codigo')
      .eq('codigo', codigo)
      .single();

    if (!clienteExistente) {
      return NextResponse.json({ message: 'Cliente não encontrado' }, { status: 404 });
    }

    // Verificar se o cliente tem pedidos associados
    const { data: pedidos } = await supabase
      .from('pedidos')
      .select('codigo')
      .eq('codigo_do_cliente', codigo)
      .limit(1);

    if (pedidos && pedidos.length > 0) {
      return NextResponse.json({ 
        message: 'Não é possível excluir cliente que possui pedidos associados' 
      }, { status: 400 });
    }

    // Excluir endereços do cliente primeiro
    await supabase
      .from('clientes_enderecos')
      .delete()
      .eq('codigo_cliente', codigo);

    // Excluir o cliente
    const { error } = await supabase
      .from('clientes')
      .delete()
      .eq('codigo', codigo);

    if (error) {
      console.error('Erro ao excluir cliente:', error);
      return NextResponse.json({ message: 'Erro ao excluir cliente' }, { status: 500 });
    }

    return NextResponse.json({
      message: 'Cliente excluído com sucesso'
    });

  } catch (error) {
    console.error('Erro na exclusão de cliente:', error);
    return NextResponse.json({ message: 'Erro interno do servidor' }, { status: 500 });
  }
}