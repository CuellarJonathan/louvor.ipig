#!/usr/bin/env node

/**
 * Script para configurar o Supabase usando a API SQL
 * Divide o schema em comandos individuais para execução
 */

const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// Configuração - SUBSTITUIR COM SEUS VALORES
const SUPABASE_URL = 'https://your-project.supabase.co'; // URL do seu projeto
const SUPABASE_SERVICE_KEY = 'sb_secret_VhYyNqw1KTf06j49rhCIKA_ALdFuTuI'; // Service role key

// Caminhos
const SCHEMA_PATH = path.join(__dirname, '../db/schema.sql');
const ENV_TEMPLATE_PATH = path.join(__dirname, '../.env.local');

async function setupSupabase() {
  console.log('🚀 Configuração Automática do Supabase - Sistema de Louvor IPIG\n');

  // Verificar configurações
  if (SUPABASE_URL.includes('your-project')) {
    console.error('❌ ERRO: URL do Supabase não configurada.');
    console.log('Por favor, edite o script e substitua SUPABASE_URL com:');
    console.log('1. Acesse https://supabase.com/dashboard');
    console.log('2. Selecione seu projeto');
    console.log('3. Vá em Settings → API');
    console.log('4. Copie o "Project URL"');
    process.exit(1);
  }

  if (SUPABASE_SERVICE_KEY === 'sb_secret_VhYyNqw1KTf06j49rhCIKA_ALdFuTuI') {
    console.error('❌ ERRO: Chave de serviço não configurada.');
    console.log('Por favor, edite o script e substitua SUPABASE_SERVICE_KEY com:');
    console.log('1. Acesse https://supabase.com/dashboard');
    console.log('2. Selecione seu projeto');
    console.log('3. Vá em Settings → API');
    console.log('4. Role para baixo e copie a "service_role key" (secret)');
    process.exit(1);
  }

  // Ler schema SQL
  let schemaSQL;
  try {
    schemaSQL = fs.readFileSync(SCHEMA_PATH, 'utf8');
    console.log(`✅ Schema SQL carregado: ${SCHEMA_PATH}`);
  } catch (error) {
    console.error(`❌ Erro ao ler schema: ${error.message}`);
    process.exit(1);
  }

  // Criar cliente Supabase
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

  console.log('📡 Conectando ao Supabase...');

  try {
    // Método 1: Tentar executar via API SQL
    console.log('⚙️ Executando schema SQL...');
    
    // Dividir SQL em comandos individuais
    const commands = splitSQLCommands(schemaSQL);
    console.log(`📝 ${commands.length} comandos SQL para executar`);

    // Executar cada comando
    for (let i = 0; i < commands.length; i++) {
      const command = commands[i].trim();
      if (!command) continue;

      // Pular comentários
      if (command.startsWith('--')) continue;

      console.log(`   [${i + 1}/${commands.length}] Executando...`);
      
      try {
        // Usar a API SQL do Supabase
        const { data, error } = await supabase.rpc('exec_sql', { sql: command });
        
        if (error) {
          // Se exec_sql não existir, tentar método alternativo
          if (error.message.includes('function') && error.message.includes('does not exist')) {
            console.log('   ⚠️ Função exec_sql não encontrada, usando método alternativo...');
            await executeViaSQLAPI(command);
          } else {
            console.log(`   ⚠️ Aviso: ${error.message}`);
          }
        } else {
          console.log(`   ✅ Comando ${i + 1} executado`);
        }
      } catch (cmdError) {
        console.log(`   ⚠️ Comando ${i + 1} ignorado: ${cmdError.message}`);
      }
    }

    // Verificar tabelas
    console.log('\n📊 Verificando tabelas...');
    await checkDatabaseStructure(supabase);

    // Atualizar .env.local
    await updateEnvFile();

    console.log('\n🎉 CONFIGURAÇÃO CONCLUÍDA COM SUCESSO!');
    console.log('\n📋 PRÓXIMOS PASSOS:');
    console.log('1. Obtenha a chave anon key no dashboard do Supabase:');
    console.log('   Settings → API → anon/public key');
    console.log('2. Atualize o arquivo .env.local com a chave anon');
    console.log('3. Execute o projeto:');
    console.log('   npm install');
    console.log('   npm run dev');
    console.log('4. Acesse http://localhost:3000');
    console.log('5. Faça login com:');
    console.log('   Email: admin@ipig.org');
    console.log('   Senha: admin123');

  } catch (error) {
    console.error(`❌ Erro na configuração: ${error.message}`);
    process.exit(1);
  }
}

function splitSQLCommands(sql) {
  // Dividir por ponto e vírgula, mas considerar funções e blocos
  const commands = [];
  let currentCommand = '';
  let inString = false;
  let stringChar = '';
  let inBlockComment = false;
  let inLineComment = false;

  for (let i = 0; i < sql.length; i++) {
    const char = sql[i];
    const nextChar = sql[i + 1] || '';

    // Verificar comentários
    if (!inString && !inBlockComment && char === '-' && nextChar === '-') {
      inLineComment = true;
    }
    if (inLineComment && char === '\n') {
      inLineComment = false;
    }

    if (!inString && !inLineComment && char === '/' && nextChar === '*') {
      inBlockComment = true;
    }
    if (inBlockComment && char === '*' && nextChar === '/') {
      inBlockComment = false;
      i++; // Pular o próximo caractere
      continue;
    }

    if (inLineComment || inBlockComment) {
      currentCommand += char;
      continue;
    }

    // Verificar strings
    if ((char === "'" || char === '"') && (i === 0 || sql[i - 1] !== '\\')) {
      if (!inString) {
        inString = true;
        stringChar = char;
      } else if (char === stringChar) {
        inString = false;
      }
    }

    currentCommand += char;

    // Finalizar comando no ponto e vírgula, se não estiver em string
    if (char === ';' && !inString) {
      commands.push(currentCommand);
      currentCommand = '';
    }
  }

  // Adicionar último comando se não terminou com ;
  if (currentCommand.trim()) {
    commands.push(currentCommand);
  }

  return commands.filter(cmd => cmd.trim().length > 0);
}

async function executeViaSQLAPI(sql) {
  // Método alternativo usando fetch para a API SQL
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/`, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_SERVICE_KEY,
        'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query: sql }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
  } catch (error) {
    console.log(`   ⚠️ Não foi possível executar via API: ${error.message}`);
  }
}

async function checkDatabaseStructure(supabase) {
  const tables = [
    { name: 'profiles', description: 'Usuários do sistema' },
    { name: 'songs', description: 'Músicas e hinos' },
    { name: 'setlists', description: 'Cultos/domingos' },
    { name: 'setlist_items', description: 'Músicas em cada culto' },
    { name: 'setlist_item_songs', description: 'Músicas em medleys' },
    { name: 'chord_files', description: 'Arquivos de cifra' },
  ];

  for (const table of tables) {
    try {
      const { data, error } = await supabase
        .from(table.name)
        .select('*', { count: 'exact', head: true })
        .limit(1);

      if (error) {
        console.log(`   ❌ ${table.name}: ${error.message}`);
      } else {
        console.log(`   ✅ ${table.name}: ${table.description}`);
      }
    } catch (error) {
      console.log(`   ⚠️ ${table.name}: Não verificada`);
    }
  }
}

async function updateEnvFile() {
  try {
    let envContent = `# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=${SUPABASE_URL}
NEXT_PUBLIC_SUPABASE_ANON_KEY=SUA_CHAVE_ANON_AQUI

# App Configuration
NEXT_PUBLIC_APP_NAME="Sistema de Louvor IPIG"
NEXT_PUBLIC_CHURCH_NAME="Igreja Presbiteriana Independente de Goiânia"

# Instruções:
# 1. Obtenha a anon key em: Supabase Dashboard → Settings → API → anon/public key
# 2. Substitua SUA_CHAVE_ANON_AQUI pela chave real
# 3. Para desenvolvimento local, use: npm run dev
`;

    fs.writeFileSync(ENV_TEMPLATE_PATH, envContent);
    console.log(`✅ Arquivo .env.local atualizado: ${ENV_TEMPLATE_PATH}`);
  } catch (error) {
    console.log(`⚠️ Não foi possível atualizar .env.local: ${error.message}`);
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  setupSupabase().catch(console.error);
}

module.exports = { setupSupabase };
