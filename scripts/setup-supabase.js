#!/usr/bin/env node

/**
 * Script para configurar automaticamente o Supabase
 * Executa o schema SQL, configura RLS e cria tabelas
 */

const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// Carregar variáveis de ambiente
require('dotenv').config({ path: '.env.local' });

// Configuração
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

// Caminho para o schema SQL
const SCHEMA_PATH = path.join(__dirname, '../db/schema.sql');

async function setupSupabase() {
  console.log('🚀 Iniciando configuração do Supabase...\n');

  // Validar chave de serviço
  if (!SUPABASE_SERVICE_KEY) {
    console.error('❌ ERRO: Chave de serviço do Supabase não configurada.');
    console.log('Por favor, configure a variável SUPABASE_SERVICE_KEY no arquivo .env.local');
    console.log('Obtenha a chave em: Supabase Dashboard → Settings → API → service_role key');
    process.exit(1);
  }

  // Validar URL
  if (!SUPABASE_URL) {
    console.error('❌ ERRO: URL do Supabase não configurada.');
    console.log('Por favor, configure a variável NEXT_PUBLIC_SUPABASE_URL no arquivo .env.local');
    console.log('Exemplo: https://abcdefghijklmnop.supabase.co');
    process.exit(1);
  }

  // Ler schema SQL
  let schemaSQL;
  try {
    schemaSQL = fs.readFileSync(SCHEMA_PATH, 'utf8');
    console.log(`✅ Schema SQL lido: ${SCHEMA_PATH}`);
  } catch (error) {
    console.error(`❌ ERRO ao ler schema SQL: ${error.message}`);
    process.exit(1);
  }

  // Criar cliente Supabase com service role key
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  console.log('📡 Conectando ao Supabase...');

  try {
    // Executar SQL via REST API
    console.log('⚙️ Executando schema SQL...');
    
    const { data, error } = await supabase.rpc('exec_sql', { sql: schemaSQL });

    if (error) {
      // Se a função exec_sql não existir, tentar método alternativo
      console.log('⚠️ Método RPC não disponível, tentando método alternativo...');
      await executeSQLViaAPI(schemaSQL);
    } else {
      console.log('✅ Schema SQL executado com sucesso!');
    }

    // Verificar tabelas criadas
    console.log('\n📊 Verificando tabelas criadas...');
    await verifyTables(supabase);

    console.log('\n🎉 Configuração do Supabase concluída com sucesso!');
    console.log('\n📋 Próximos passos:');
    console.log('1. Configure as variáveis de ambiente no .env.local:');
    console.log(`   NEXT_PUBLIC_SUPABASE_URL=${SUPABASE_URL}`);
    console.log('   NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon-aqui');
    console.log('2. Execute o projeto: npm run dev');
    console.log('3. Acesse http://localhost:3000');

  } catch (error) {
    console.error(`❌ ERRO durante a configuração: ${error.message}`);
    console.error('Detalhes:', error);
    process.exit(1);
  }
}

async function executeSQLViaAPI(sql) {
  // Método alternativo: usar fetch diretamente para a API do Supabase
  const response = await fetch(`${SUPABASE_URL}/rest/v1/`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=minimal',
    },
    body: JSON.stringify({ query: sql }),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }

  console.log('✅ SQL executado via API REST');
}

async function verifyTables(supabase) {
  const expectedTables = ['profiles', 'songs', 'setlists', 'setlist_items', 'setlist_item_songs', 'chord_files'];
  
  for (const table of expectedTables) {
    try {
      const { data, error } = await supabase
        .from(table)
        .select('count', { count: 'exact', head: true });

      if (error) {
        console.log(`   ❌ ${table}: ${error.message}`);
      } else {
        console.log(`   ✅ ${table}: Tabela criada`);
      }
    } catch (error) {
      console.log(`   ⚠️ ${table}: Não foi possível verificar`);
    }
  }
}

// Executar script
if (require.main === module) {
  setupSupabase().catch(console.error);
}

module.exports = { setupSupabase };
