@echo off
echo ========================================
echo  INSTALADOR SIMPLIFICADO
echo  Sistema de Louvor IPIG
echo ========================================
echo.

echo Este instalador irá:
echo 1. Verificar Node.js
echo 2. Instalar dependências
echo 3. Configurar ambiente
echo.

echo Pressione qualquer tecla para continuar...
pause >nul
echo.

:check_node
echo Verificando Node.js...
where node >nul 2>nul
if %errorlevel% equ 0 (
    echo ✅ Node.js encontrado
    node --version
) else (
    echo ❌ Node.js não encontrado
    echo.
    echo 📦 Por favor, instale Node.js:
    echo 1. Acesse: https://nodejs.org
    echo 2. Baixe a versão LTS (20.11.0)
    echo 3. Execute o instalador
    echo 4. Marque "Add to PATH"
    echo 5. Reinicie o terminal após instalar
    echo.
    echo Após instalar, execute este script novamente.
    pause
    exit /b 1
)
echo.

:check_npm
echo Verificando npm...
where npm >nul 2>nul
if %errorlevel% equ 0 (
    echo ✅ npm encontrado
    npm --version
) else (
    echo ❌ npm não encontrado
    echo 📦 npm deve vir com Node.js
    echo Reinicie o terminal ou verifique a instalação.
    pause
    exit /b 1
)
echo.

:install_deps
echo Instalando dependências...
if exist package.json (
    echo 📦 Executando npm install...
    npm install
    if %errorlevel% equ 0 (
        echo ✅ Dependências instaladas com sucesso
    ) else (
        echo ❌ Erro ao instalar dependências
        echo Tente executar manualmente: npm install
        pause
        exit /b 1
    )
) else (
    echo ❌ Arquivo package.json não encontrado
    pause
    exit /b 1
)
echo.

:check_env
echo Verificando configurações...
if exist .env.local (
    echo ✅ Arquivo .env.local encontrado
) else (
    echo 📝 Criando arquivo .env.local...
    echo # Supabase Configuration > .env.local
    echo NEXT_PUBLIC_SUPABASE_URL=https://mvgkeyrnriajykfkrqcy.supabase.co >> .env.local
    echo NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_0x6UmHyGHVxG1D0qs8rmPw_Af2HlCHj >> .env.local
    echo. >> .env.local
    echo # App Configuration >> .env.local
    echo NEXT_PUBLIC_APP_NAME="Sistema de Louvor IPIG" >> .env.local
    echo NEXT_PUBLIC_CHURCH_NAME="Igreja Presbiteriana da Ilha do Governador" >> .env.local
    echo ✅ Arquivo .env.local criado
)
echo.

echo ========================================
echo  INSTALAÇÃO CONCLUÍDA!
echo ========================================
echo.
echo 📋 PRÓXIMOS PASSOS:
echo.
echo 1. Configure o banco de dados:
echo    Execute: npm run setup:direct
echo    Ou execute manualmente no SQL Editor do Supabase:
echo    - db/schema.sql
echo    - db/seed.sql (opcional)
echo.
echo 2. Inicie o servidor:
echo    npm run dev
echo.
echo 3. Acesse a aplicação:
echo    http://localhost:3000
echo.
echo 4. Credenciais de teste:
echo    Email: admin@ipig.org
echo    Senha: admin123
echo.
echo 📚 Mais informações em INSTALACAO.md
echo.
pause
