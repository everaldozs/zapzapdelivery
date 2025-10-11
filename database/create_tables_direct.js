const { createClient } = require('@supabase/supabase-js');

// Configuração do Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Variáveis de ambiente do Supabase não encontradas!');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function createTablesDirectly() {
  console.log('🚀 Criando tabelas financeiras diretamente no Supabase...\n');

  try {
    // 1. Criar tabela contas_pagar
    console.log('📋 Criando tabela contas_pagar...');
    const { error: errorContasPagar } = await supabase
      .from('contas_pagar')
      .insert([{
        codigo: '00000000-0000-0000-0000-000000000000',
        codigo_do_estabelecimento: '00000000-0000-0000-0000-000000000000',
        descricao: 'teste',
        valor: 0,
        data_vencimento: '2025-01-01',
        status: 'pendente'
      }]);

    if (errorContasPagar && errorContasPagar.message.includes('relation "public.contas_pagar" does not exist')) {
      console.log('❌ Tabela contas_pagar não existe. Vamos criá-la via SQL raw...');
      
      // Usar uma abordagem diferente - criar via API REST
      const response1 = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseKey}`,
          'apikey': supabaseKey
        },
        body: JSON.stringify({
          sql: `
            CREATE TABLE IF NOT EXISTS contas_pagar (
              codigo UUID PRIMARY KEY DEFAULT gen_random_uuid(),
              codigo_do_estabelecimento UUID NOT NULL,
              descricao TEXT NOT NULL,
              valor DECIMAL(10,2) NOT NULL,
              data_vencimento DATE NOT NULL,
              data_pagamento DATE,
              status VARCHAR(20) DEFAULT 'pendente' CHECK (status IN ('pendente', 'pago', 'vencido', 'cancelado')),
              observacoes TEXT,
              created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
              updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );
          `
        })
      });

      if (!response1.ok) {
        console.log('❌ Método exec_sql não disponível. Tentando abordagem alternativa...');
        
        // Se exec_sql não funcionar, vamos tentar criar as tabelas usando o SQL Editor do Supabase
        console.log('📝 As tabelas precisam ser criadas manualmente no Supabase.');
        console.log('🔗 Acesse: https://supabase.com/dashboard/project/chltyyagyhebmnnjvgwl/sql');
        console.log('\n📋 Execute o seguinte SQL no SQL Editor do Supabase:\n');
        
        const sqlScript = `
-- Criar tabela contas_pagar
CREATE TABLE IF NOT EXISTS contas_pagar (
  codigo UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo_do_estabelecimento UUID NOT NULL,
  descricao TEXT NOT NULL,
  valor DECIMAL(10,2) NOT NULL,
  data_vencimento DATE NOT NULL,
  data_pagamento DATE,
  status VARCHAR(20) DEFAULT 'pendente' CHECK (status IN ('pendente', 'pago', 'vencido', 'cancelado')),
  observacoes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar tabela contas_receber
CREATE TABLE IF NOT EXISTS contas_receber (
  codigo UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo_do_estabelecimento UUID NOT NULL,
  codigo_cliente UUID,
  descricao TEXT NOT NULL,
  valor DECIMAL(10,2) NOT NULL,
  data_vencimento DATE NOT NULL,
  data_recebimento DATE,
  status VARCHAR(20) DEFAULT 'pendente' CHECK (status IN ('pendente', 'recebido', 'vencido', 'cancelado')),
  observacoes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar índices para otimização
CREATE INDEX IF NOT EXISTS idx_contas_pagar_estabelecimento ON contas_pagar(codigo_do_estabelecimento);
CREATE INDEX IF NOT EXISTS idx_contas_pagar_status ON contas_pagar(status);
CREATE INDEX IF NOT EXISTS idx_contas_pagar_vencimento ON contas_pagar(data_vencimento);

CREATE INDEX IF NOT EXISTS idx_contas_receber_estabelecimento ON contas_receber(codigo_do_estabelecimento);
CREATE INDEX IF NOT EXISTS idx_contas_receber_status ON contas_receber(status);
CREATE INDEX IF NOT EXISTS idx_contas_receber_vencimento ON contas_receber(data_vencimento);
CREATE INDEX IF NOT EXISTS idx_contas_receber_cliente ON contas_receber(codigo_cliente);

-- Habilitar RLS (Row Level Security)
ALTER TABLE contas_pagar ENABLE ROW LEVEL SECURITY;
ALTER TABLE contas_receber ENABLE ROW LEVEL SECURITY;

-- Criar políticas de segurança (RLS)
CREATE POLICY "Usuários podem ver contas do seu estabelecimento - contas_pagar" ON contas_pagar
  FOR ALL USING (
    codigo_do_estabelecimento IN (
      SELECT codigo FROM estabelecimentos 
      WHERE codigo IN (
        SELECT codigo_do_estabelecimento FROM usuarios 
        WHERE email = auth.jwt() ->> 'email'
      )
    )
  );

CREATE POLICY "Usuários podem ver contas do seu estabelecimento - contas_receber" ON contas_receber
  FOR ALL USING (
    codigo_do_estabelecimento IN (
      SELECT codigo FROM estabelecimentos 
      WHERE codigo IN (
        SELECT codigo_do_estabelecimento FROM usuarios 
        WHERE email = auth.jwt() ->> 'email'
      )
    )
  );

-- Inserir dados de exemplo (opcional)
INSERT INTO contas_pagar (codigo_do_estabelecimento, descricao, valor, data_vencimento, status) 
VALUES 
  ('550e8400-e29b-41d4-a716-446655440000', 'Fornecedor ABC - Produtos', 1500.00, '2025-02-15', 'pendente'),
  ('550e8400-e29b-41d4-a716-446655440000', 'Aluguel Janeiro 2025', 2500.00, '2025-01-31', 'pendente')
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO contas_receber (codigo_do_estabelecimento, descricao, valor, data_vencimento, status) 
VALUES 
  ('550e8400-e29b-41d4-a716-446655440000', 'Venda Cliente XYZ', 850.00, '2025-02-10', 'pendente'),
  ('550e8400-e29b-41d4-a716-446655440000', 'Serviço Prestado', 1200.00, '2025-01-25', 'pendente')
ON CONFLICT (codigo) DO NOTHING;
        `;
        
        console.log(sqlScript);
        console.log('\n🎯 Após executar o SQL acima, as tabelas estarão criadas e prontas para uso!');
        
        return;
      }
    } else {
      console.log('✅ Tabela contas_pagar já existe ou foi criada!');
    }

    console.log('\n🎉 Processo concluído!');

  } catch (error) {
    console.error('❌ Erro:', error.message);
    
    // Mostrar instruções manuais
    console.log('\n📝 Como as tabelas não puderam ser criadas automaticamente,');
    console.log('você precisa criá-las manualmente no Supabase:');
    console.log('\n1. Acesse: https://supabase.com/dashboard/project/chltyyagyhebmnnjvgwl/sql');
    console.log('2. Cole o SQL que será exibido a seguir');
    console.log('3. Clique em "Run" para executar');
    console.log('\n' + '='.repeat(50));
  }
}

createTablesDirectly();