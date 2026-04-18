@echo off
echo ========================================
echo  CONFIGURAÇÃO DO BANCO DE DADOS
echo  Sistema de Louvor IPIG
echo ========================================
echo.

echo Verificando Node.js...
where node >nul 2>nul
if %errorlevel% equ 0 (
    echo ✅ Node.js encontrado
    node --version
) else (
    echo ❌ Node.js não encontrado
    echo Adicionando ao PATH...
    set PATH=%PATH%;C:\Program Files\nodejs
)

echo.
echo Verificando npm...
where npm >nul 2>nul
if %errorlevel% equ 0 (
    echo ✅ npm encontrado
    npm --version
) else (
    echo ❌ npm não encontrado
    echo Usando caminho completo...
    set NPM_CMD="C:\Program Files\nodejs\npm.cmd"
)

echo.
echo Executando setup do banco de dados...
echo.
echo 📋 Este script irá:
echo 1. Conectar ao Supabase
echo 2. Executar schema SQL
echo 3. Configurar RLS e tabelas
echo 4. (Opcional) Inserir dados de exemplo
echo.

set /p RUN_SEED=Deseja executar seed de dados iniciais? (s/n): 

if "%RUN_SEED%"=="s" (
    echo 🌱 Executando com seed...
    node scripts/run-schema.js
) else (
    echo ⚙️ Executando apenas schema...
    node -e "const { runSchema } = require('./scripts/run-schema.js'); runSchema().then(() => console.log('✅ Schema executado')).catch(console.error);"
)

echo.
echo ========================================
echo  CONFIGURAÇÃO CONCLUÍDA!
echo ========================================
echo.
echo 📋 PRÓXIMOS PASSOS:
echo 1. Inicie o servidor:
echo    npm run dev
echo    ou
echo    node node_modules/.bin/next dev
echo.
echo 2. Acesse:
echo    http://localhost:3000
echo.
echo 3. Credenciais:
echo    Email: admin@ipig.org
echo    Senha: admin123
echo.
pause
