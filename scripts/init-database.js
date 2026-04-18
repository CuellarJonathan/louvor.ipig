#!/usr/bin/env node

/**
 * Script para inicializar o banco de dados do Supabase
 * Usa a CLI do Supabase ou API direta
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Configurações
const SUPABASE_PROJECT_ID = 'seu-project-id'; // Substituir
const SUPABASE_DB_PASSWORD = 'seu-password'; // Substituir
const SUPABASE_REGION = 'us-east-1'; // ou sua região

// Caminhos
const SCHEMA_PATH = path.join(__dirname, '../db/schema.sql');
const SEED_PATH = path.join(__dirname, '../db/seed.sql');
const ENV_PATH = path.join(__dirname, '../.env.local');

async function initDatabase() {
  console.log('🗄️  Inicialização do Banco de Dados - Sistema de Louvor IPIG\n');

  // Verificar se Supabase CLI está instalado
  try {
    execSync('supabase --version', { stdio: 'ignore' });
    console.log('✅ Supabase CLI detectado');
  } catch (error) {
    console.log('❌ Supabase CLI não encontrado');
    console.log('📦 Instale com: npm install -g supabase');
    console.log('🔗 Ou use: https://supabase.com/docs/guides/cli');
    process.exit(1);
  }

  // Verificar configurações
  if (SUPABASE_PROJECT_ID === 'seu-project-id') {
    console.error('❌ ERRO: Project ID não configurado.');
    console.log('Por favor, edite o script com:');
    console.log('1. Acesse https://supabase.com/dashboard');
    console.log('2. Selecione seu projeto');
    console.log('3. Vá em Settings → General');
    console.log('4. Copie o "Reference ID"');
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

  // Criar arquivo temporário para schema
  const tempSchemaPath = path.join(__dirname, 'temp-schema.sql');
  fs.writeFileSync(tempSchemaPath, schemaSQL);

  try {
    // Método 1: Usar Supabase CLI para aplicar schema
    console.log('⚙️ Aplicando schema com Supabase CLI...');
    
    // Comando para aplicar schema
    const command = `supabase db push --project-ref ${SUPABASE_PROJECT_ID} --db-password ${SUPABASE_DB_PASSWORD} --file ${tempSchemaPath}`;
    
    console.log(`📝 Executando: ${command}`);
    execSync(command, { stdio: 'inherit' });
    
    console.log('✅ Schema aplicado com sucesso!');

    // Executar seed se existir
    if (fs.existsSync(SEED_PATH)) {
      console.log('🌱 Executando seed de dados iniciais...');
      const seedSQL = fs.readFileSync(SEED_PATH, 'utf8');
      const tempSeedPath = path.join(__dirname, 'temp-seed.sql');
      fs.writeFileSync(tempSeedPath, seedSQL);
      
      const seedCommand = `supabase db push --project-ref ${SUPABASE_PROJECT_ID} --db-password ${SUPABASE_DB_PASSWORD} --file ${tempSeedPath}`;
      execSync(seedCommand, { stdio: 'inherit' });
      
      console.log('✅ Seed executado com sucesso!');
    }

    // Obter URL e chaves do projeto
    console.log('🔑 Obtendo configurações do projeto...');
    const configCommand = `supabase projects list --json`;
    const output = execSync(configCommand, { encoding: 'utf8' });
    
    try {
      const projects = JSON.parse(output);
      const project = projects.find(p => p.id === SUPABASE_PROJECT_ID);
      
      if (project) {
        updateEnvFile(project);
      } else {
        console.log('⚠️ Não foi possível obter detalhes do projeto');
        createEnvTemplate();
      }
    } catch (parseError) {
      console.log('⚠️ Não foi possível parsear output, criando template...');
      createEnvTemplate();
    }

    // Limpar arquivos temporários
    fs.unlinkSync(tempSchemaPath);
    if (fs.existsSync(path.join(__dirname, 'temp-seed.sql'))) {
      fs.unlinkSync(path.join(__dirname, 'temp-seed.sql'));
    }

    console.log('\n🎉 BANCO DE DADOS CONFIGURADO COM SUCESSO!');
    console.log('\n📋 PRÓXIMOS PASSOS:');
    console.log('1. Configure o arquivo .env.local com as chaves');
    console.log('2. Instale as dependências: npm install');
    console.log('3. Execute o projeto: npm run dev');
    console.log('4. Acesse http://localhost:3000');
    console.log('5. Use as credenciais:');
    console.log('   Email: admin@ipig.org');
    console.log('   Senha: admin123');

  } catch (error) {
    console.error(`❌ Erro durante a configuração: ${error.message}`);
    
    // Limpar arquivos temporários em caso de erro
    if (fs.existsSync(tempSchemaPath)) {
      fs.unlinkSync(tempSchemaPath);
    }
    if (fs.existsSync(path.join(__dirname, 'temp-seed.sql'))) {
      fs.unlinkSync(path.join(__dirname, 'temp-seed.sql'));
    }
    
    process.exit(1);
  }
}

function updateEnvFile(project) {
  try {
    const envContent = `# Supabase Configuration - Auto-generated
NEXT_PUBLIC_SUPABASE_URL=${project.endpoint}
NEXT_PUBLIC_SUPABASE_ANON_KEY=${project.anon_key}

# App Configuration
NEXT_PUBLIC_APP_NAME="Sistema de Louvor IPIG"
NEXT_PUBLIC_CHURCH_NAME="Igreja Presbiteriana Independente de Goiânia"

# Nota: A service_role key deve ser mantida em segredo
# e não deve ser incluída no frontend
SUPABASE_SERVICE_ROLE_KEY=${project.service_role_key}

# Para obter as chaves manualmente:
# 1. Acesse: https://supabase.com/dashboard/project/${project.id}/settings/api
# 2. Use a "anon/public key" para NEXT_PUBLIC_SUPABASE_ANON_KEY
# 3. A "service_role key" é para uso no backend apenas
`;

    fs.writeFileSync(ENV_PATH, envContent);
    console.log(`✅ Arquivo .env.local atualizado: ${ENV_PATH}`);
  } catch (error) {
    console.log(`⚠️ Não foi possível atualizar .env.local: ${error.message}`);
    createEnvTemplate();
  }
}

function createEnvTemplate() {
  const template = `# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://${SUPABASE_PROJECT_ID}.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon-aqui

# App Configuration
NEXT_PUBLIC_APP_NAME="Sistema de Louvor IPIG"
NEXT_PUBLIC_CHURCH_NAME="Igreja Presbiteriana Independente de Goiânia"

# Instruções:
# 1. Acesse: https://supabase.com/dashboard/project/${SUPABASE_PROJECT_ID}/settings/api
# 2. Copie a "anon/public key" para NEXT_PUBLIC_SUPABASE_ANON_KEY
# 3. O "Project URL" é o NEXT_PUBLIC_SUPABASE_URL
`;

  fs.writeFileSync(ENV_PATH, template);
  console.log(`📄 Template .env.local criado: ${ENV_PATH}`);
  console.log('⚠️ Preencha as chaves manualmente');
}

// Executar se chamado diretamente
if (require.main === module) {
  initDatabase().catch(console.error);
}

module.exports = { initDatabase };
