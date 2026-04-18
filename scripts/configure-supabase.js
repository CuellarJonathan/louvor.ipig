#!/usr/bin/env node

/**
 * Script principal de configuração do Supabase
 * Combina schema, seed e configuração de ambiente
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

// Configuração interativa
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Caminhos
const SCHEMA_PATH = path.join(__dirname, '../db/schema.sql');
const SEED_PATH = path.join(__dirname, '../db/seed.sql');
const ENV_PATH = path.join(__dirname, '../.env.local');

async function main() {
  console.log('🎵 CONFIGURAÇÃO DO SISTEMA DE LOUVOR IPIG 🎵\n');
  console.log('Este script irá ajudá-lo a configurar o Supabase para o sistema.\n');

  // Verificar se temos Node.js e npm
  console.log('🔍 Verificando ambiente...');
  try {
    const nodeVersion = process.version;
    console.log(`✅ Node.js ${nodeVersion}`);
  } catch (error) {
    console.log('❌ Node.js não encontrado');
    console.log('📦 Instale Node.js 18+ em: https://nodejs.org');
    process.exit(1);
  }

  // Perguntar método de configuração
  console.log('\n📋 MÉTODOS DE CONFIGURAÇÃO DISPONÍVEIS:');
  console.log('1. Manual (Recomendado) - Você executa os passos manualmente');
  console.log('2. Automático - Usando Supabase CLI (requer instalação)');
  console.log('3. Via API - Usando service key fornecida');

  const method = await askQuestion('\nEscolha o método (1-3): ');

  switch (method) {
    case '1':
      await manualSetup();
      break;
    case '2':
      await cliSetup();
      break;
    case '3':
      await apiSetup();
      break;
    default:
      console.log('❌ Opção inválida');
      process.exit(1);
  }

  rl.close();
}

async function manualSetup() {
  console.log('\n📖 CONFIGURAÇÃO MANUAL - PASSO A PASSO\n');

  console.log('1. 📝 CRIE UM PROJETO NO SUPABASE:');
  console.log('   • Acesse: https://supabase.com');
  console.log('   • Clique em "New project"');
  console.log('   • Preencha nome, senha do banco e região');
  console.log('   • Aguarde a criação do projeto\n');

  console.log('2. 🗄️ EXECUTE O SCHEMA SQL:');
  console.log('   • No dashboard do projeto, vá em "SQL Editor"');
  console.log('   • Clique em "New query"');
  console.log('   • Copie o conteúdo de: db/schema.sql');
  console.log('   • Cole no editor e execute (Ctrl+Enter)\n');

  console.log('3. 🌱 EXECUTE O SEED (OPCIONAL):');
  console.log('   • Repita o passo 2 com o arquivo: db/seed.sql');
  console.log('   • Isso criará dados de exemplo\n');

  console.log('4. 🔑 CONFIGURE AS VARIÁVEIS DE AMBIENTE:');
  console.log('   • No dashboard, vá em "Settings → API"');
  console.log('   • Copie:');
  console.log('     • Project URL → NEXT_PUBLIC_SUPABASE_URL');
  console.log('     • anon/public key → NEXT_PUBLIC_SUPABASE_ANON_KEY');
  console.log('   • Edite o arquivo .env.local com esses valores\n');

  console.log('5. 🚀 EXECUTE O PROJETO:');
  console.log('   • npm install');
  console.log('   • npm run dev');
  console.log('   • Acesse: http://localhost:3000\n');

  console.log('6. 👥 CRIE SUA CONTA:');
  console.log('   • Na página de login, clique em "Criar Conta"');
  console.log('   • Use um email real para receber confirmação');
  console.log('   • Após confirmar o email, faça login\n');

  console.log('🎉 CONFIGURAÇÃO COMPLETA!');
  console.log('\n📚 RECURSOS ADICIONAIS:');
  console.log('• Documentação: README.md');
  console.log('• Schema completo: db/schema.sql');
  console.log('• Demonstração: public/index.html');
}

async function cliSetup() {
  console.log('\n⚡ CONFIGURAÇÃO COM SUPABASE CLI\n');

  console.log('📦 PRÉ-REQUISITOS:');
  console.log('• Supabase CLI instalado: npm install -g supabase');
  console.log('• Login na CLI: supabase login');
  console.log('• Projeto criado no Supabase\n');

  // Usar credenciais fornecidas
  const projectId = 'mvgkeyrnriajykfkrqcy';
  const dbPassword = await askQuestion('Senha do banco de dados (definida na criação do projeto): ');
  
  console.log(`\n📋 Usando projeto: ${projectId}`);
  console.log(`🔗 URL: https://${projectId}.supabase.co`);

  console.log('\n🚀 Executando configuração...');

  // Verificar se CLI está instalada
  try {
    require('child_process').execSync('supabase --version', { stdio: 'ignore' });
  } catch (error) {
    console.log('❌ Supabase CLI não encontrado');
    console.log('Instale com: npm install -g supabase');
    process.exit(1);
  }

  // Aplicar schema
  try {
    const schemaSQL = fs.readFileSync(SCHEMA_PATH, 'utf8');
    const tempSchema = path.join(__dirname, 'temp-schema.sql');
    fs.writeFileSync(tempSchema, schemaSQL);

    const command = `supabase db push --project-ref ${projectId} --db-password ${dbPassword} --file ${tempSchema}`;
    console.log(`📝 Executando: ${command}`);
    require('child_process').execSync(command, { stdio: 'inherit' });

    fs.unlinkSync(tempSchema);
    console.log('✅ Schema aplicado com sucesso!');

    // Aplicar seed se solicitado
    const runSeed = await askQuestion('Executar seed de dados iniciais? (s/n): ');
    if (runSeed.toLowerCase() === 's') {
      const seedSQL = fs.readFileSync(SEED_PATH, 'utf8');
      const tempSeed = path.join(__dirname, 'temp-seed.sql');
      fs.writeFileSync(tempSeed, seedSQL);

      const seedCommand = `supabase db push --project-ref ${projectId} --db-password ${dbPassword} --file ${tempSeed}`;
      require('child_process').execSync(seedCommand, { stdio: 'inherit' });

      fs.unlinkSync(tempSeed);
      console.log('✅ Seed executado com sucesso!');
    }

    // Criar .env.local
    const envContent = `# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://${projectId}.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon-aqui

# App Configuration
NEXT_PUBLIC_APP_NAME="Sistema de Louvor IPIG"
NEXT_PUBLIC_CHURCH_NAME="Igreja Presbiteriana da Ilha do Governador"

# Instruções:
# 1. Obtenha a anon key em: https://supabase.com/dashboard/project/${projectId}/settings/api
# 2. Substitua "sua-chave-anon-aqui" pela chave real
`;

    fs.writeFileSync(ENV_PATH, envContent);
    console.log(`✅ Arquivo .env.local criado: ${ENV_PATH}`);

    console.log('\n🎉 CONFIGURAÇÃO CONCLUÍDA!');
    console.log('\n📋 PRÓXIMOS PASSOS:');
    console.log('1. Obtenha a anon key no dashboard do Supabase');
    console.log('2. Atualize o arquivo .env.local');
    console.log('3. Execute: npm install && npm run dev');
    console.log('4. Acesse: http://localhost:3000');

  } catch (error) {
    console.error(`❌ Erro: ${error.message}`);
    process.exit(1);
  }
}

async function apiSetup() {
  console.log('\n🔐 CONFIGURAÇÃO VIA API\n');

  const serviceKey = await askQuestion('Service role key: ');
  const projectUrl = await askQuestion('Project URL (https://xxx.supabase.co): ');

  console.log('\n⚠️  AVISO:');
  console.log('A service role key tem acesso total ao banco.');
  console.log('Mantenha-a em segredo e nunca a exponha no frontend.\n');

  console.log('📝 Para configurar via API:');
  console.log('1. Use o SQL Editor no dashboard do Supabase');
  console.log('2. Execute o conteúdo de db/schema.sql');
  console.log('3. Execute db/seed.sql (opcional)');
  console.log('4. Configure o .env.local com:');
  console.log(`   NEXT_PUBLIC_SUPABASE_URL=${projectUrl}`);
  console.log('   NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon');

  // Oferecer para criar .env.local
  const createEnv = await askQuestion('\nCriar arquivo .env.local? (s/n): ');
  if (createEnv.toLowerCase() === 's') {
    const envContent = `# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=${projectUrl}
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon-aqui

# App Configuration
NEXT_PUBLIC_APP_NAME="Sistema de Louvor IPIG"
NEXT_PUBLIC_CHURCH_NAME="Igreja Presbiteriana da Ilha do Governador"

# Service key (apenas para referência, não usar no frontend)
# SUPABASE_SERVICE_ROLE_KEY=${serviceKey}
`;

    fs.writeFileSync(ENV_PATH, envContent);
    console.log(`✅ Arquivo .env.local criado: ${ENV_PATH}`);
  }

  console.log('\n🎉 INFORMAÇÕES SALVAS!');
  console.log('\n📋 PRÓXIMOS PASSOS:');
  console.log('1. Execute o schema SQL no dashboard do Supabase');
  console.log('2. Obtenha a anon key em Settings → API');
  console.log('3. Atualize o .env.local');
  console.log('4. Execute: npm install && npm run dev');
}

function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

// Executar
if (require.main === module) {
  main().catch(console.error);
}

module.exports = { main };
