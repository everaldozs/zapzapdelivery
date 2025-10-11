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

const migrationSQL = `
ALTER TABLE clientes 
ADD COLUMN IF NOT EXISTS codigo_estabelecimento VARCHAR(50) REFERENCES estabelecimentos(codigo);
`;

async function runMigration() {
  try {
    console.log('🚀 Executando migração para adicionar coluna codigo_estabelecimento...');
    
    const { data, error } = await supabase.rpc('exec_sql', { sql: migrationSQL });
    
    if (error) {
      console.error('❌ Erro ao executar migração:', error);
      console.log('📋 Por favor, execute o SQL manualmente no Supabase SQL Editor:');
      console.log(migrationSQL);
    } else {
      console.log('✅ Coluna adicionada com sucesso!');
    }
  } catch (error) {
    console.error('❌ Erro geral:', error);
  }
}

runMigration();