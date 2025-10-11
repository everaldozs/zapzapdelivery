const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://chltyyagyhebmnnjvgwl.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNobHR5eWFneWhlYm1ubmp2Z3dsIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODAyOTkxMywiZXhwIjoyMDczNjA1OTEzfQ.XPdvOYl8zTz482ngPyZwFDMPic9GXvwONJWaGtlG3gY';

const supabase = createClient(supabaseUrl, supabaseKey);

const migrationSQL = `
-- Adicionar colunas faltantes na tabela contas_pagar
ALTER TABLE contas_pagar 
ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'pendente',
ADD COLUMN IF NOT EXISTS forma_pagamento VARCHAR(50),
ADD COLUMN IF NOT EXISTS codigo_fornecedor VARCHAR(50),
ADD COLUMN IF NOT EXISTS observacao TEXT,
ADD COLUMN IF NOT EXISTS comprovante_url TEXT;

-- Adicionar colunas faltantes na tabela contas_receber (para consistência)
ALTER TABLE contas_receber 
ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'pendente',
ADD COLUMN IF NOT EXISTS forma_recebimento VARCHAR(50),
ADD COLUMN IF NOT EXISTS observacao TEXT,
ADD COLUMN IF NOT EXISTS comprovante_url TEXT;

-- Criar índices para melhor performance (se não existirem)
CREATE INDEX IF NOT EXISTS idx_contas_pagar_status ON contas_pagar(status);
CREATE INDEX IF NOT EXISTS idx_contas_pagar_vencimento ON contas_pagar(data_vencimento);
CREATE INDEX IF NOT EXISTS idx_contas_receber_status ON contas_receber(status);
CREATE INDEX IF NOT EXISTS idx_contas_receber_vencimento ON contas_receber(data_vencimento);
`;

async function runMigration() {
  try {
    console.log('🚀 Executando migração do banco de dados...');
    
    // Executar o SQL usando a função RPC exec_sql se disponível
    const { data, error } = await supabase.rpc('exec_sql', { sql: migrationSQL });
    
    if (error) {
      console.log('ℹ️  Método exec_sql não disponível. Tentando abordagem alternativa...');
      
      // Se exec_sql não funcionar, tentar executar cada comando separadamente
      const commands = migrationSQL.split(';').filter(cmd => cmd.trim());
      
      for (const cmd of commands) {
        if (cmd.trim()) {
          console.log(`Executando: ${cmd.trim().substring(0, 50)}...`);
          const { error: cmdError } = await supabase.rpc('exec_sql', { sql: cmd + ';' });
          if (cmdError) {
            console.log(`⚠️  Comando não pôde ser executado automaticamente: ${cmdError.message}`);
          }
        }
      }
      
      console.log('✅ Migração parcialmente executada. Alguns comandos precisam ser executados manualmente no SQL Editor do Supabase.');
      console.log('🔗 Acesse: https://supabase.com/dashboard/project/chltyyagyhebmnnjvgwl/sql');
      console.log('📋 Cole o seguinte SQL:');
      console.log(migrationSQL);
    } else {
      console.log('✅ Migração executada com sucesso!');
    }
    
    // Verificar se as alterações foram aplicadas
    console.log('🔍 Verificando alterações...');
    const { data: columns, error: checkError } = await supabase
      .from('information_schema.columns')
      .select('table_name, column_name, data_type, is_nullable')
      .in('table_name', ['contas_pagar', 'contas_receber'])
      .in('column_name', ['status', 'forma_pagamento', 'forma_recebimento', 'codigo_fornecedor', 'observacao', 'comprovante_url'])
      .order('table_name')
      .order('column_name');
    
    if (checkError) {
      console.log('❌ Erro ao verificar colunas:', checkError.message);
    } else {
      console.log('📊 Colunas encontradas:');
      columns.forEach(col => {
        console.log(`   ${col.table_name}.${col.column_name} (${col.data_type})`);
      });
    }
    
  } catch (error) {
    console.log('❌ Erro na migração:', error.message);
    console.log('📝 Você precisa executar o SQL manualmente no Supabase:');
    console.log('🔗 https://supabase.com/dashboard/project/chltyyagyhebmnnjvgwl/sql');
  }
}

runMigration();