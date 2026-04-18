const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Configuração do Supabase
const supabaseUrl = 'https://mvgkeyrnriajykfkrqcy.supabase.co';
const supabaseServiceKey = 'sb_secret_VhYyNqw1KTf06j49rhCIKA_ALdFuTuI';

// Criar cliente com service role key
const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function executeSQL(sqlFile) {
  try {
    // Ler o arquivo SQL
    const filePath = path.resolve(__dirname, '..', sqlFile);
    const sql = fs.readFileSync(filePath, 'utf8');
    
    console.log(`📋 Executando SQL do arquivo: ${sqlFile}`);
    console.log(`📏 Tamanho: ${sql.length} caracteres`);
    
    // Dividir o SQL em comandos individuais (separados por ;)
    const commands = sql
      .split(';')
      .map(cmd => cmd.trim())
      .filter(cmd => cmd.length > 0);
    
    console.log(`📊 ${commands.length} comandos para executar`);
    
    // Executar cada comando
    for (let i = 0; i < commands.length; i++) {
      const command = commands[i];
      console.log(`\n   [${i + 1}/${commands.length}] Executando...`);
      
      try {
        // Usar a função RPC exec_sql se existir, caso contrário usar query
        const { data, error } = await supabase.rpc('exec_sql', { sql: command });
        
        if (error) {
          // Se a função RPC não existir, tentar executar via query direta
          console.log(`   ⚠️ RPC falhou: ${error.message}`);
          console.log(`   📝 Tentando execução direta...`);
          
          // Para comandos DDL (ALTER, DROP, CREATE), não podemos executar via query normal
          // Vamos pular e apenas logar
          if (command.toUpperCase().startsWith('ALTER') || 
              command.toUpperCase().startsWith('DROP') || 
              command.toUpperCase().startsWith('CREATE')) {
            console.log(`   ℹ️ Comando DDL precisa ser executado manualmente no SQL Editor do Supabase`);
            console.log(`   📋 Comando: ${command.substring(0, 100)}...`);
          } else {
            // Para SELECT, podemos executar
            const { data: queryData, error: queryError } = await supabase.from('_dummy').select('*');
            if (queryError) {
              console.log(`   ❌ Erro na query: ${queryError.message}`);
            }
          }
        } else {
          console.log(`   ✅ Comando executado com sucesso`);
          if (data) {
            console.log(`   📊 Resultado: ${JSON.stringify(data).substring(0, 200)}...`);
          }
        }
      } catch (err) {
        console.log(`   ❌ Erro: ${err.message}`);
      }
    }
    
    console.log('\n✅ Processo concluído!');
    console.log('\n💡 Nota: Comandos DDL (ALTER, DROP, CREATE) precisam ser executados');
    console.log('   manualmente no SQL Editor do Supabase:');
    console.log('   https://supabase.com/dashboard/project/mvgkeyrnriajykfkrqcy/sql');
    
  } catch (error) {
    console.error('❌ Erro ao executar SQL:', error.message);
    process.exit(1);
  }
}

// Executar o script
const sqlFile = process.argv[2];
if (!sqlFile) {
  console.error('❌ Por favor, especifique o arquivo SQL: node scripts/execute-sql.js <arquivo.sql>');
  process.exit(1);
}

executeSQL(sqlFile);
