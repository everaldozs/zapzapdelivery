const { createClient } = require('@supabase/supabase-js');

// Configuração do Supabase
const supabaseUrl = 'https://chltyyagyhebmnnjvgwl.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNobHR5eWFneWhlYm1ubmp2Z3dsIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODAyOTkxMywiZXhwIjoyMDczNjA1OTEzfQ.XPdvOYl8zTz482ngPyZwFDMPic9GXvwONJWaGtlG3gY';

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkTable() {
  try {
    console.log('🔍 Verificando tabela contas_receber...');
    
    // 1. Tentar buscar alguns registros para ver se a tabela existe
    const { data, error } = await supabase
      .from('contas_receber')
      .select('*')
      .limit(1);
    
    if (error) {
      console.error('❌ Erro ao acessar tabela contas_receber:');
      console.error('Código:', error.code);
      console.error('Mensagem:', error.message);
      console.error('Detalhes:', error.details);
      
      // Se for erro de coluna não encontrada, pode ser a constraint
      if (error.message.includes('column') && error.message.includes('not found')) {
        console.log('\n💡 Possível problema: Coluna codigo_cliente ainda existe com constraint');
        console.log('Execute o script de migração no SQL Editor do Supabase:');
        console.log('1. Acesse https://supabase.com/dashboard/project/chltyyagyhebmnnjvgwl/sql');
        console.log('2. Cole o conteúdo de database/migrate_remove_codigo_cliente.sql');
        console.log('3. Execute o script');
      }
      
      return;
    }
    
    console.log('✅ Tabela contas_receber acessada com sucesso');
    console.log(`📊 ${data.length} registro(s) encontrado(s)`);
    
    if (data.length > 0) {
      console.log('\n📋 Estrutura do primeiro registro:');
      console.log(JSON.stringify(data[0], null, 2));
    }
    
  } catch (error) {
    console.error('❌ Erro inesperado:', error);
  }
}

// Executar a verificação
checkTable();