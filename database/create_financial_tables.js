const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Configuração do Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Variáveis de ambiente do Supabase não encontradas!');
  console.error('Certifique-se de que NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY estão definidas no .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function createFinancialTables() {
  try {
    console.log('🚀 Iniciando criação das tabelas financeiras...\n');

    // Ler o arquivo SQL
    const sqlPath = path.join(__dirname, 'supabase_financial_tables.sql');
    const sqlContent = fs.readFileSync(sqlPath, 'utf8');

    // Dividir o SQL em comandos individuais
    const sqlCommands = sqlContent
      .split(';')
      .map(cmd => cmd.trim())
      .filter(cmd => cmd.length > 0 && !cmd.startsWith('--'));

    console.log(`📝 Executando ${sqlCommands.length} comandos SQL...\n`);

    for (let i = 0; i < sqlCommands.length; i++) {
      const command = sqlCommands[i];
      
      if (command.includes('CREATE TABLE')) {
        const tableName = command.match(/CREATE TABLE.*?(\w+)\s*\(/)?.[1];
        console.log(`📋 Criando tabela: ${tableName}`);
      } else if (command.includes('CREATE INDEX')) {
        const indexName = command.match(/CREATE INDEX.*?(\w+)\s+ON/)?.[1];
        console.log(`🔍 Criando índice: ${indexName}`);
      } else if (command.includes('CREATE POLICY')) {
        console.log(`🔒 Criando política de segurança`);
      } else if (command.includes('INSERT INTO')) {
        const tableName = command.match(/INSERT INTO\s+(\w+)/)?.[1];
        console.log(`📊 Inserindo dados de exemplo em: ${tableName}`);
      } else if (command.includes('ALTER TABLE')) {
        console.log(`⚙️ Configurando RLS`);
      }

      try {
        const { error } = await supabase.rpc('exec_sql', { sql: command });
        
        if (error) {
          console.error(`❌ Erro ao executar comando: ${error.message}`);
          console.error(`Comando: ${command.substring(0, 100)}...`);
        } else {
          console.log(`✅ Comando executado com sucesso`);
        }
      } catch (err) {
        console.error(`❌ Erro inesperado: ${err.message}`);
      }
      
      console.log(''); // Linha em branco para separar
    }

    // Verificar se as tabelas foram criadas
    console.log('🔍 Verificando se as tabelas foram criadas...\n');
    
    const { data: contasPagar, error: errorCP } = await supabase
      .from('contas_pagar')
      .select('count', { count: 'exact', head: true });
    
    const { data: contasReceber, error: errorCR } = await supabase
      .from('contas_receber')
      .select('count', { count: 'exact', head: true });

    if (!errorCP) {
      console.log('✅ Tabela contas_pagar criada com sucesso!');
    } else {
      console.log('❌ Erro ao verificar tabela contas_pagar:', errorCP.message);
    }

    if (!errorCR) {
      console.log('✅ Tabela contas_receber criada com sucesso!');
    } else {
      console.log('❌ Erro ao verificar tabela contas_receber:', errorCR.message);
    }

    console.log('\n🎉 Processo concluído!');
    console.log('\n📋 Próximos passos:');
    console.log('1. Acesse o painel do Supabase');
    console.log('2. Vá para Table Editor');
    console.log('3. Verifique se as tabelas contas_pagar e contas_receber foram criadas');
    console.log('4. Teste o cadastro de contas no sistema');

  } catch (error) {
    console.error('❌ Erro geral:', error.message);
    process.exit(1);
  }
}

// Executar o script
createFinancialTables();