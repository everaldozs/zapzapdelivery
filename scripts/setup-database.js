const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Carregar variáveis de ambiente manualmente
const envPath = path.join(__dirname, '..', '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const envVars = {};

envContent.split('\n').forEach(line => {
  const [key, value] = line.split('=');
  if (key && value) {
    envVars[key.trim()] = value.trim();
  }
});

const supabase = createClient(
  envVars.NEXT_PUBLIC_SUPABASE_URL,
  envVars.SUPABASE_SERVICE_ROLE_KEY
);
let uuidv4;
async function loadUuid() {
  const uuidModule = await import('uuid');
  uuidv4 = uuidModule.v4;
}

async function setupDatabase() {
  await loadUuid();
  console.log('🚀 Configurando banco de dados...');
  
  try {
    // 1. Criar estabelecimento
    console.log('📍 Criando estabelecimento...');
    const estabelecimentoId = uuidv4();
    const { data: estabelecimento, error: errorEst } = await supabase
      .from('estabelecimentos')
      .upsert({
        codigo: estabelecimentoId,
        nome: 'Smash Burguer',
        endereco: 'Rua das Delícias, 123 - Centro',
        telefone: '(11) 99999-0001',
        email: 'contato@smashburguer.com',
        cnpj: '12.345.678/0001-90'
      }, { onConflict: 'codigo' });
    
    if (errorEst) {
      console.error('❌ Erro ao criar estabelecimento:', errorEst);
    } else {
      console.log('✅ Estabelecimento criado/atualizado com ID:', estabelecimentoId);
    }

    // 2. Criar 7 clientes para o estabelecimento
    console.log('👥 Criando 7 clientes...');
    const clientes = [
      {
        codigo: uuidv4(),
        nome: 'João Silva',
        telefone: '(11) 99999-9999',
        email: 'joao@email.com',
        endereco: 'Rua das Flores',
        numero: '123',
        bairro: 'Centro',
        cidade: 'São Paulo',
        uf: 'SP',
        cep: '01234-567',
        codigo_estabelecimento: estabelecimentoId
      },
      {
        codigo: uuidv4(),
        nome: 'Maria Oliveira',
        telefone: '(11) 98888-8888',
        email: 'maria@email.com',
        endereco: 'Avenida Principal',
        numero: '456',
        bairro: 'Jardim',
        cidade: 'São Paulo',
        uf: 'SP',
        cep: '01234-568',
        codigo_estabelecimento: estabelecimentoId
      },
      {
        codigo: uuidv4(),
        nome: 'Pedro Santos',
        telefone: '(11) 97777-7777',
        email: 'pedro@email.com',
        endereco: 'Rua Secundária',
        numero: '789',
        bairro: 'Vila',
        cidade: 'São Paulo',
        uf: 'SP',
        cep: '01234-569',
        codigo_estabelecimento: estabelecimentoId
      },
      {
        codigo: uuidv4(),
        nome: 'Ana Costa',
        telefone: '(11) 96666-6666',
        email: 'ana@email.com',
        endereco: 'Travessa das Rosas',
        numero: '101',
        bairro: 'Centro',
        cidade: 'São Paulo',
        uf: 'SP',
        cep: '01234-570',
        codigo_estabelecimento: estabelecimentoId
      },
      {
        codigo: uuidv4(),
        nome: 'Lucas Ferreira',
        telefone: '(11) 95555-5555',
        email: 'lucas@email.com',
        endereco: 'Rua das Palmeiras',
        numero: '202',
        bairro: 'Jardim',
        cidade: 'São Paulo',
        uf: 'SP',
        cep: '01234-571',
        codigo_estabelecimento: estabelecimentoId
      },
      {
        codigo: uuidv4(),
        nome: 'Fernanda Lima',
        telefone: '(11) 94444-4444',
        email: 'fernanda@email.com',
        endereco: 'Avenida das Árvores',
        numero: '303',
        bairro: 'Vila',
        cidade: 'São Paulo',
        uf: 'SP',
        cep: '01234-572',
        codigo_estabelecimento: estabelecimentoId
      },
      {
        codigo: uuidv4(),
        nome: 'Rafael Almeida',
        telefone: '(11) 93333-3333',
        email: 'rafael@email.com',
        endereco: 'Rua dos Jardins',
        numero: '404',
        bairro: 'Centro',
        cidade: 'São Paulo',
        uf: 'SP',
        cep: '01234-573',
        codigo_estabelecimento: estabelecimentoId
      }
    ];

    const clienteIds = [];
    for (const cliente of clientes) {
      const { data, error: errorCli } = await supabase
        .from('clientes')
        .insert(cliente)
        .select('codigo')
        .single();
      
      if (errorCli) {
        console.error(`❌ Erro ao criar cliente:`, errorCli);
      } else {
        console.log(`✅ Cliente ${cliente.nome} criado com ID: ${data.codigo}`);
        clienteIds.push(data.codigo);
      }
    }

    // 3. Criar produtos
    console.log('🍔 Criando produtos...');
    const produtos = [
      {
        codigo: uuidv4(),
        codigo_estabelecimento: estabelecimentoId,
        nome_do_produto: 'X-Burger Especial',
        descricao: 'Hambúrguer artesanal com queijo, alface e tomate',
        preco: 25.00,
        categoria: 'Hambúrgueres'
      },
      {
        codigo: uuidv4(),
        codigo_estabelecimento: estabelecimentoId,
        nome_do_produto: 'Batata Frita',
        descricao: 'Batata frita crocante',
        preco: 12.00,
        categoria: 'Acompanhamentos'
      },
      {
        codigo: uuidv4(),
        codigo_estabelecimento: estabelecimentoId,
        nome_do_produto: 'Smash Duplo',
        descricao: 'Dois hambúrgueres smash com queijo',
        preco: 32.00,
        categoria: 'Hambúrgueres'
      },
      {
        codigo: uuidv4(),
        codigo_estabelecimento: estabelecimentoId,
        nome_do_produto: 'Refrigerante',
        descricao: 'Refrigerante gelado 350ml',
        preco: 8.00,
        categoria: 'Bebidas'
      }
    ];

    const produtoIds = [];
    for (const produto of produtos) {
      const { data, error: errorProd } = await supabase
        .from('produtos')
        .insert(produto)
        .select('codigo')
        .single();
      
      if (errorProd) {
        console.error(`❌ Erro ao criar produto ${produto.nome_do_produto}:`, errorProd);
      } else {
        console.log(`✅ Produto ${produto.nome_do_produto} criado com ID: ${data.codigo}`);
        produtoIds.push(data.codigo);
      }
    }

    // 4. Criar pedido 20251002
    console.log('📋 Criando pedido 20251002...');
    const pedidoId = uuidv4();
    const pedido = {
      codigo: pedidoId,
      numero_do_pedido: '20251002',
      codigo_do_cliente: clienteIds[0] || 'default_client_id',
      codigo_do_estabelecimento: estabelecimentoId,
      status: 'pedindo',
      forma_de_pagamento: 'Pix',
      forma_de_entrega: 'Delivery',
      valor_entrega: 5.00,
      total_do_pedido: 77.00,
      data_criacao: new Date().toISOString(),
      observacao: 'Pedido de teste para validação do Kanban'
    };
    
    const { data: pedidoData, error: errorPed } = await supabase
      .from('pedidos')
      .insert(pedido)
      .select()
      .single();
    
    if (errorPed) {
      console.error('❌ Erro ao criar pedido:', errorPed);
    } else {
      console.log('✅ Pedido 20251002 criado com ID:', pedidoData.codigo);
    }

    // 5. Criar itens do pedido
    console.log('🛒 Criando itens do pedido...');
    const itensPedido = [
      {
        codigo_pedido: pedidoId,
        codigo_produto: produtoIds[0] || 'default_prod_id',
        quantidade: 2,
        preco_unitario: 25.00
      },
      {
        codigo_pedido: pedidoId,
        codigo_produto: produtoIds[1] || 'default_prod_id',
        quantidade: 1,
        preco_unitario: 12.00
      }
    ];

    for (const item of itensPedido) {
      const { error: errorItem } = await supabase
        .from('itens_pedido')
        .insert(item);
      
      if (errorItem) {
        console.log('❌ Erro ao criar item do pedido:', errorItem);
      } else {
        console.log(`✅ Item do pedido criado: ${item.codigo_produto}`);
      }
    }

    // 6. Verificar pedido criado
    console.log('🔍 Verificando pedido criado...');
    const { data: pedidoCompleto, error: errorVerif } = await supabase
      .from('pedidos')
      .select(`
        *,
        clientes(*),
        estabelecimentos(*),
        itens_pedido(*)
      `)
      .eq('numero_do_pedido', '20251002')
      .single();
    
    if (errorVerif) {
      console.log('❌ Erro ao verificar pedido:', errorVerif);
    } else {
      console.log('✅ Pedido verificado com sucesso:', pedidoCompleto);
    }

    console.log('🎉 Banco de dados configurado com sucesso!');
    
  } catch (error) {
    console.error('💥 Erro geral:', error);
  }
}

setupDatabase();