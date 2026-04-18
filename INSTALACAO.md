# 📋 INSTALAÇÃO DO SISTEMA DE LOUVOR IPIG

Este guia irá ajudá-lo a configurar o ambiente de desenvolvimento e executar o sistema.

## 🖥️ PRÉ-REQUISITOS

### 1. Node.js (versão 18 ou superior)
- **Download:** https://nodejs.org
- **Versão recomendada:** 20.11.0 LTS
- **Verificação:** `node --version`

### 2. Git (opcional, para controle de versão)
- **Download:** https://git-scm.com

## 🚀 INSTALAÇÃO RÁPIDA (Windows)

### Opção A: Script Automático (Recomendado)

1. **Execute como administrador:**
   ```cmd
   # Abra o PowerShell como administrador
   # Execute:
   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
   ```

2. **Execute o script:**
   ```powershell
   .\setup-environment.ps1
   ```

### Opção B: Instalação Manual

#### Passo 1: Instalar Node.js
1. Baixe o instalador: https://nodejs.org/dist/v20.11.0/node-v20.11.0-x64.msi
2. Execute o instalador
3. Marque "Add to PATH"
4. Conclua a instalação

#### Passo 2: Verificar instalação
```cmd
node --version
npm --version
```

#### Passo 3: Instalar dependências
```cmd
npm install
```

## 🗄️ CONFIGURAÇÃO DO BANCO DE DADOS

### Credenciais do Supabase:
- **Project ID:** `[SEU_PROJECT_ID]`
- **URL:** `https://[SEU_PROJECT_ID].supabase.co`
- **Chave Pública:** `[SUA_CHAVE_PUBLICA]`
- **Chave Secreta:** `[SUA_CHAVE_SECRETA]`

### Executar Schema do Banco:

#### Opção 1: Script Automático
```cmd
npm run setup:direct
```

#### Opção 2: Manual (SQL Editor)
1. Acesse: https://supabase.com/dashboard/project/mvgkeyrnriajykfkrqcy
2. Vá em **SQL Editor**
3. Execute o conteúdo de `db/schema.sql`
4. (Opcional) Execute `db/seed.sql` para dados de exemplo

## 🏃 EXECUTAR A APLICAÇÃO

### 1. Iniciar servidor de desenvolvimento:
```cmd
npm run dev
```

### 2. Acessar a aplicação:
- URL: http://localhost:3000
- Credenciais de teste:
  - Email: `admin@ipig.org`
  - Senha: `admin123`

## 📁 ESTRUTURA DO PROJETO

```
louvor.ipig/
├── app/                    # Páginas Next.js (App Router)
├── components/            # Componentes React reutilizáveis
├── lib/                   # Utilitários e configurações
├── db/                   # Scripts de banco de dados
│   ├── schema.sql        # Schema completo com RLS
│   └── seed.sql          # Dados iniciais
├── scripts/              # Scripts de configuração
├── public/               # Arquivos estáticos
└── package.json          # Dependências e scripts
```

## 🛠️ SCRIPTS DISPONÍVEIS

```json
"scripts": {
  "dev": "next dev",                    # Inicia servidor de desenvolvimento
  "build": "next build",                # Build para produção
  "start": "next start",                # Inicia servidor de produção
  "lint": "next lint",                  # Verifica código
  "setup": "node scripts/configure-supabase.js",      # Setup interativo
  "setup:direct": "node scripts/run-schema.js",       # Executa schema automaticamente
  "setup:cli": "node scripts/init-database.js",       # Usa Supabase CLI
  "setup:manual": "node scripts/configure-supabase.js" # Instruções manuais
}
```

## 🔧 SOLUÇÃO DE PROBLEMAS

### 1. "npm não é reconhecido"
- Reinicie o terminal após instalar Node.js
- Verifique se Node.js está no PATH:
  ```cmd
  echo %PATH%
  ```
- Adicione manualmente ao PATH:
  ```cmd
  setx PATH "%PATH%;C:\Program Files\nodejs"
  ```

### 2. Erro de execução de scripts PowerShell
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### 3. Erro de conexão com Supabase
- Verifique as credenciais em `.env.local`
- Confirme que o projeto existe em https://supabase.com

### 4. Erro ao executar schema
- Execute manualmente no SQL Editor do Supabase
- Verifique permissões da service role key

## 📞 SUPORTE

### Recursos:
- **Documentação Next.js:** https://nextjs.org/docs
- **Documentação Supabase:** https://supabase.com/docs
- **Repositório GitHub:** https://github.com/CuellarJonathan/louvor.ipig

### Contato:
- **Igreja:** Igreja Presbiteriana da Ilha do Governador (IPIG)
- **Sistema:** Sistema de Gerenciamento de Louvor

## 🎯 FUNCIONALIDADES IMPLEMENTADAS

- ✅ Autenticação com Supabase Auth
- ✅ Cadastro de músicas (pasta + hinário)
- ✅ Escalas de domingo com medleys
- ✅ Estatísticas de uso
- ✅ Pasta de cifras
- ✅ Dashboard responsivo
- ✅ Controle de permissões (RLS)
- ✅ Interface em português

---

**Pronto para começar? Execute:**
```cmd
npm install
npm run setup:direct
npm run dev
```

Acesse: http://localhost:3000
