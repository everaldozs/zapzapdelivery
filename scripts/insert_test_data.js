const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://chltyyagyhebmnnjvgwl.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNobHR5eWFneWhlYm1ubmp2Z3dsIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODAyOTkxMywiZXhwIjoyMDczNjA1OTEzfQ.XPdvOYl8zTz482ngPyZwFDMPic9GXvwONJWaGtlG3gY'
);

async function insertTestData() {
  try {
    // Primeiro, vamos verificar se já existe um estabelecimento
    const { data: estabelecimentos } = await supabase
      .from('estabelecimentos')
      .select('codigo')
      .limit(1);

    let codigoEstabelecimento;
    
    if (!estabelecimentos || estabelecimentos.length === 0) {
      // Inserir estabelecimento de teste
      const { data: novoEstab, error: errorEstab } = await supabase
        .from('estabelecimentos')
        .insert({
          codigo: 'EST001',
          nome: 'Smash Burger Rondonópolis',
          tipo_estabelecimento: 'Restaurante',
          endereco: 'Rua das Flores, 123',
          telefone: '(65) 99999-9999',
          email: 'contato@smashburger.com',
          ativo: true
        })
        .select()
        .single();

      if (errorEstab) {
        console.error('Erro ao inserir estabelecimento:', errorEstab);
        return;
      }
      codigoEstabelecimento = novoEstab.codigo;
      console.log('Estabelecimento inserido:', novoEstab);
    } else {
      codigoEstabelecimento = estabelecimentos[0].codigo;
      console.log('Usando estabelecimento existente:', codigoEstabelecimento);
    }

    // Inserir clientes de teste
    const clientes = [
      { nome: 'João Silva', email: 'joao@email.com', telefone: '(65) 99999-1111', cpf: '123.456.789-01' },
      { nome: 'Maria Santos', email: 'maria@email.com', telefone: '(65) 99999-2222', cpf: '123.456.789-02' },
      { nome: 'Pedro Costa', email: 'pedro@email.com', telefone: '(65) 99999-3333', cpf: '123.456.789-03' },
      { nome: 'Ana Oliveira', email: 'ana@email.com', telefone: '(65) 99999-4444', cpf: '123.456.789-04' },
      { nome: 'Carlos Souza', email: 'carlos@email.com', telefone: '(65) 99999-5555', cpf: '123.456.789-05' }
    ];

    for (const cliente of clientes) {
      const { error } = await supabase
        .from('clientes')
        .insert({
          ...cliente,
          codigo_estabelecimento: codigoEstabelecimento
        });

      if (error) {
        console.error('Erro ao inserir cliente:', error);
      } else {
        console.log('Cliente inserido:', cliente.nome);
      }
    }

    // Verificar total de clientes inseridos
    const { data: totalClientes } = await supabase
      .from('clientes')
      .select('id')
      .eq('codigo_estabelecimento', codigoEstabelecimento);

    console.log(`Total de clientes para estabelecimento ${codigoEstabelecimento}:`, totalClientes?.length || 0);

    // Inserir um usuário de teste para o estabelecimento
    const { data: usuario, error: usuarioError } = await supabase
      .from('usuarios')
      .upsert({
        email: 'admin@smashburger.com',
        nome: 'Admin',
        sobrenome: 'Smash Burger',
        codigo_estabelecimento: codigoEstabelecimento
      })
      .select()
      .single();

    if (usuarioError) {
      console.error('Erro ao inserir usuário:', usuarioError);
    } else {
      console.log('Usuário inserido/atualizado:', usuario);
    }

  } catch (error) {
    console.error('Erro geral:', error);
  }
}

insertTestData();