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

// GET - Listar clientes
export async function GET(request: NextRequest) {
  try {
    const authResult = await verificarAutenticacao(request);
    if (!authResult.isAuthenticated) {
      return NextResponse.json({ message: 'Não autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const busca = searchParams.get('busca') || '';
    const pagina = parseInt(searchParams.get('pagina') || '1');
    const limite = parseInt(searchParams.get('limite') || '50');
    const offset = (pagina - 1) * limite;

    let query = supabase
      .from('clientes')
      .select(`
        *,
        clientes_enderecos!inner(
          endereco,
          numero,
          complemento,
          bairro,
          cidade,
          uf,
          cep,
          principal
        )
      `, { count: 'exact' })
      .eq('clientes_enderecos.principal', true)
      .order('nome', { ascending: true });

    // Aplicar filtro de busca se fornecido
    if (busca) {
      query = query.or(`nome.ilike.%${busca}%,sobrenome.ilike.%${busca}%,email.ilike.%${busca}%,telefone.ilike.%${busca}%`);
    }

    // Aplicar paginação
    query = query.range(offset, offset + limite - 1);

    const { data: clientes, error, count } = await query;

    if (error) {
      console.error('Erro ao buscar clientes:', error);
      return NextResponse.json({ message: 'Erro ao buscar clientes' }, { status: 500 });
    }

    return NextResponse.json({
      clientes: clientes || [],
      total: count || 0,
      pagina,
      limite,
      totalPaginas: Math.ceil((count || 0) / limite)
    });

  } catch (error) {
    console.error('Erro na API de clientes:', error);
    return NextResponse.json({ message: 'Erro interno do servidor' }, { status: 500 });
  }
}

// POST - Criar novo cliente
export async function POST(request: NextRequest) {
  try {
    const authResult = await verificarAutenticacao(request);
    if (!authResult.isAuthenticated) {
      return NextResponse.json({ message: 'Não autorizado' }, { status: 401 });
    }

    // Verificar se o usuário tem permissão para criar clientes
    const tiposPermitidos = ['administrador', 'gerente', 'atendente', 'estabelecimento']
    if (!tiposPermitidos.includes(authResult.usuario.tipo_usuario)) {
      return NextResponse.json({ message: 'Sem permissão para criar clientes' }, { status: 403 });
    }

    const clienteData: ClienteData = await request.json();

    // Detectar se a coluna cpf existe
    const cpfExiste = await colunaExisteClientes('cpf');

    // Validações básicas
    if (!clienteData.nome || clienteData.nome.trim().length < 2) {
      return NextResponse.json({ message: 'Nome é obrigatório e deve ter pelo menos 2 caracteres' }, { status: 400 });
    }
    // Validar CPF obrigatório e formato mínimo somente se a coluna existir
    let cpfLimpo: string | null = null;
    if (cpfExiste) {
      if (!clienteData.cpf || clienteData.cpf.replace(/\D/g, '').length !== 11) {
        return NextResponse.json({ message: 'CPF é obrigatório e deve conter 11 dígitos' }, { status: 400 });
      }
      cpfLimpo = clienteData.cpf.replace(/\D/g, '');

      // Verificar duplicidade de CPF
      const { data: cpfExistente, error: erroVerificarCpf } = await supabase
        .from('clientes')
        .select('codigo')
        .eq('cpf', cpfLimpo)
        .single();
      if (erroVerificarCpf && (erroVerificarCpf.message || '').toLowerCase().includes('more than one row returned')) {
        // Se mais de um registro, trata como existente
        return NextResponse.json({ message: 'Já existe um cliente com este CPF' }, { status: 400 });
      }
      if (cpfExistente) {
        return NextResponse.json({ message: 'Já existe um cliente com este CPF' }, { status: 400 });
      }
    }

    // Verificar se já existe um cliente com o mesmo email
    if (clienteData.email) {
      const { data: clienteExistente } = await supabase
        .from('clientes')
        .select('codigo')
        .eq('email', clienteData.email)
        .single();

      if (clienteExistente) {
        return NextResponse.json({ message: 'Já existe um cliente com este email' }, { status: 400 });
      }
    }

    // Validar endereços: ao menos um e exatamente um principal
    if (!clienteData.enderecos || clienteData.enderecos.length === 0) {
      return NextResponse.json({ message: 'Inclua ao menos um endereço' }, { status: 400 });
    }
    const principais = clienteData.enderecos.filter(e => e.principal);
    if (principais.length !== 1) {
      return NextResponse.json({ message: 'Marque exatamente um endereço como principal' }, { status: 400 });
    }
    for (const e of clienteData.enderecos) {
      if (!e.endereco || e.endereco.trim().length < 3) {
        return NextResponse.json({ message: 'Endereço inválido. Informe ao menos 3 caracteres.' }, { status: 400 });
      }
    }

    // Construir payload de inserção
    const payloadCliente: any = {
      nome: clienteData.nome.trim(),
      sobrenome: clienteData.sobrenome?.trim() || null,
      telefone: clienteData.telefone?.trim() || null,
      email: clienteData.email?.trim() || null
    };
    if (cpfExiste && cpfLimpo) {
      payloadCliente.cpf = cpfLimpo;
    }

    // Criar o cliente
    const { data: novoCliente, error: erroCliente } = await supabase
      .from('clientes')
      .insert(payloadCliente)
      .select()
      .single();

    if (erroCliente) {
      console.error('Erro ao criar cliente:', erroCliente);
      return NextResponse.json({ message: 'Erro ao criar cliente' }, { status: 500 });
    }

    // Inserir endereços do cliente
    const enderecosParaInserir = clienteData.enderecos.map(e => ({
      codigo_cliente: novoCliente.codigo,
      endereco: e.endereco?.trim(),
      numero: e.numero?.trim() || null,
      bairro: e.bairro?.trim() || null,
      cidade: e.cidade?.trim() || null,
      uf: e.uf || null,
      cep: e.cep?.replace(/\D/g, '') || null,
      complemento: e.complemento?.trim() || null,
      principal: !!e.principal
    }));

    const { error: erroEnderecos } = await supabase
      .from('clientes_enderecos')
      .insert(enderecosParaInserir);

    if (erroEnderecos) {
      console.error('Erro ao inserir endereços do cliente:', erroEnderecos);
      // rollback do cliente
      await supabase.from('clientes').delete().eq('codigo', novoCliente.codigo);
      return NextResponse.json({ message: 'Erro ao salvar endereços do cliente' }, { status: 500 });
    }

    return NextResponse.json({
      message: 'Cliente criado com sucesso',
      cliente: novoCliente
    }, { status: 201 });

  } catch (error) {
    console.error('Erro na criação de cliente:', error);
    return NextResponse.json({ message: 'Erro interno do servidor' }, { status: 500 });
  }
}

// PUT - Atualizar cliente
export async function PUT(request: NextRequest) {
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

    const { codigo, ...clienteData } = await request.json();

    if (!codigo) {
      return NextResponse.json({ message: 'Código do cliente é obrigatório' }, { status: 400 });
    }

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

    return NextResponse.json({
      message: 'Cliente atualizado com sucesso',
      cliente: clienteAtualizado
    });

  } catch (error) {
    console.error('Erro na atualização de cliente:', error);
    return NextResponse.json({ message: 'Erro interno do servidor' }, { status: 500 });
  }
}

// DELETE - Excluir cliente
export async function DELETE(request: NextRequest) {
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

    const { searchParams } = new URL(request.url);
    const codigo = searchParams.get('codigo');

    if (!codigo) {
      return NextResponse.json({ message: 'Código do cliente é obrigatório' }, { status: 400 });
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