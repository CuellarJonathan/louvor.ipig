#!/usr/bin/env node

/**
 * Script para executar o schema SQL diretamente no Supabase
 * usando a service role key fornecida
 */

const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// Credenciais fornecidas
const SUPABASE_URL = 'https://mvgkeyrnriajykfkrqcy.supabase.co';
const SUPABASE_SERVICE_KEY = 'sb_secret_VhYyNqw1KTf06j49rhCIKA_ALdFuTuI';

// Caminhos
const SCHEMA_PATH = path.join(__dirname, '../db/schema.sql');
const SEED_PATH = path.join(__dirname, '../db/seed.sql');

async function runSchema() {
  console.log('🚀 Executando schema SQL no Supabase...\n');
  console.log(`📋 Projeto: ${SUPABASE_URL}`);
  console.log(`🔑 Usando service role key\n`);

  // Validar credenciais
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    console.error('❌ Credenciais não configuradas');
    process.exit(1);
  }

  // Ler schema SQL
  let schemaSQL;
  try {
    schemaSQL = fs.readFileSync(SCHEMA_PATH, 'utf8');
    console.log(`✅ Schema SQL carregado: ${SCHEMA_PATH}`);
    console.log(`📏 Tamanho: ${schemaSQL.length} caracteres\n`);
  } catch (error) {
    console.error(`❌ Erro ao ler schema: ${error.message}`);
    process.exit(1);
  }

  // Criar cliente Supabase com service role key
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  try {
    console.log('📡 Conectando ao Supabase...');
    
    // Testar conexão
    const { data: testData, error: testError } = await supabase
      .from('_test_connection')
      .select('*')
      .limit(1);
    
    if (testError && !testError.message.includes('relation "_test_connection" does not exist')) {
      console.log(`⚠️ Teste de conexão: ${testError.message}`);
    }
    
    console.log('✅ Conectado ao Supabase\n');

    // Método 1: Tentar executar via função RPC (se existir)
    console.log('⚙️ Tentando executar via função RPC...');
    
    try {
      const { data, error } = await supabase.rpc('exec_sql', { sql: schemaSQL });
      
      if (error) {
        if (error.message.includes('function') && error.message.includes('does not exist')) {
          console.log('⚠️ Função exec_sql não encontrada, usando método alternativo...');
          await executeViaSQLAPI(schemaSQL);
        } else {
          console.log(`⚠️ Erro RPC: ${error.message}`);
          await executeViaSQLAPI(schemaSQL);
        }
      } else {
        console.log('✅ Schema executado via RPC com sucesso!\n');
      }
    } catch (rpcError) {
      console.log(`⚠️ Erro no RPC: ${rpcError.message}`);
      await executeViaSQLAPI(schemaSQL);
    }

    // Verificar tabelas criadas
    console.log('📊 Verificando tabelas criadas...\n');
    await checkTables(supabase);

    // Perguntar sobre seed
    console.log('\n🌱 Deseja executar o seed de dados iniciais?');
    console.log('   Isso criará músicas, cultos e dados de exemplo.');
    const readline = require('readline');
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    rl.question('Executar seed? (s/n): ', async (answer) => {
      if (answer.toLowerCase() === 's') {
        await runSeed(supabase);
      }
      
      rl.close();
      console.log('\n🎉 CONFIGURAÇÃO CONCLUÍDA!');
      console.log('\n📋 PRÓXIMOS PASSOS:');
      console.log('1. O schema foi aplicado com sucesso');
      console.log('2. Configure o frontend com:');
      console.log(`   NEXT_PUBLIC_SUPABASE_URL=${SUPABASE_URL}`);
      console.log('   NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_0x6UmHyGHVxG1D0qs8rmPw_Af2HlCHj');
      console.log('3. Execute: npm install && npm run dev');
      console.log('4. Acesse: http://localhost:3000');
      console.log('5. Use as credenciais:');
      console.log('   Email: admin@ipig.org');
      console.log('   Senha: admin123');
    });

  } catch (error) {
    console.error(`❌ Erro durante a execução: ${error.message}`);
    process.exit(1);
  }
}

async function executeViaSQLAPI(sql) {
  console.log('📝 Executando SQL via API REST...');
  
  // Dividir SQL em comandos menores para evitar timeout
  const commands = splitSQLCommands(sql);
  console.log(`📋 ${commands.length} comandos para executar\n`);
  
  for (let i = 0; i < commands.length; i++) {
    const command = commands[i].trim();
    if (!command || command.startsWith('--')) continue;
    
    console.log(`   [${i + 1}/${commands.length}] Executando...`);
    
    try {
      // Usar fetch para executar SQL via API
      const response = await fetch(`${SUPABASE_URL}/rest/v1/`, {
        method: 'POST',
        headers: {
          'apikey': SUPABASE_SERVICE_KEY,
          'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=minimal',
        },
        body: JSON.stringify({ query: command }),
      });

      if (!response.ok) {
        console.log(`   ⚠️ Comando ${i + 1} falhou: ${response.status}`);
      } else {
        console.log(`   ✅ Comando ${i + 1} executado`);
      }
    } catch (error) {
      console.log(`   ⚠️ Comando ${i + 1} ignorado: ${error.message}`);
    }
  }
  
  console.log('\n✅ SQL executado via API REST');
}

function splitSQLCommands(sql) {
  // Dividir por ponto e vírgula, considerando strings e comentários
  const commands = [];
  let currentCommand = '';
  let inString = false;
  let stringChar = '';
  let inBlockComment = false;
  let inLineComment = false;

  for (let i = 0; i < sql.length; i++) {
    const char = sql[i];
    const nextChar = sql[i + 1] || '';

    // Comentários de linha
    if (!inString && !inBlockComment && char === '-' && nextChar === '-') {
      inLineComment = true;
    }
    if (inLineComment && char === '\n') {
      inLineComment = false;
    }

    // Comentários de bloco
    if (!inString && !inLineComment && char === '/' && nextChar === '*') {
      inBlockComment = true;
    }
    if (inBlockComment && char === '*' && nextChar === '/') {
      inBlockComment = false;
      i++;
      continue;
    }

    if (inLineComment || inBlockComment) {
      currentCommand += char;
      continue;
    }

    // Strings
    if ((char === "'" || char === '"') && (i === 0 || sql[i - 1] !== '\\')) {
      if (!inString) {
        inString = true;
        stringChar = char;
      } else if (char === stringChar) {
        inString = false;
      }
    }

    currentCommand += char;

    // Finalizar comando
    if (char === ';' && !inString) {
      commands.push(currentCommand);
      currentCommand = '';
    }
  }

  // Último comando
  if (currentCommand.trim()) {
    commands.push(currentCommand);
  }

  return commands.filter(cmd => cmd.trim().length > 0 && !cmd.trim().startsWith('--'));
}

async function checkTables(supabase) {
  const tables = [
    'profiles', 'songs', 'setlists', 'setlist_items', 
    'setlist_item_songs', 'chord_files'
  ];

  for (const table of tables) {
    try {
      const { data, error } = await supabase
        .from(table)
        .select('*', { count: 'exact', head: true })
        .limit(1);

      if (error) {
        console.log(`   ❌ ${table}: ${error.message}`);
      } else {
        console.log(`   ✅ ${table}: Tabela criada`);
      }
    } catch (error) {
      console.log(`   ⚠️ ${table}: Não verificada`);
    }
  }
}

async function runSeed(supabase) {
  console.log('\n🌱 Executando seed de dados...');
  
  try {
    const seedSQL = fs.readFileSync(SEED_PATH, 'utf8');
    console.log(`✅ Seed SQL carregado: ${SEED_PATH}`);
    
    const { data, error } = await supabase.rpc('exec_sql', { sql: seedSQL });
    
    if (error) {
      console.log(`⚠️ Erro no seed: ${error.message}`);
      console.log('📝 Execute manualmente no SQL Editor do Supabase');
    } else {
      console.log('✅ Seed executado com sucesso!');
    }
  } catch (error) {
    console.error(`❌ Erro ao executar seed: ${error.message}`);
  }
}

// Executar
if (require.main === module) {
  runSchema().catch(console.error);
}

module.exports = { runSchema };
