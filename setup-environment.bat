@echo off
echo ========================================
echo  CONFIGURAÇÃO DO AMBIENTE DE DESENVOLVIMENTO
echo  Sistema de Louvor IPIG
echo ========================================
echo.

echo [1/6] Verificando sistema...
echo Sistema Operacional: Windows
echo Diretório Atual: %CD%
echo.

echo [2/6] Verificando Node.js...
where node >nul 2>nul
if %errorlevel% equ 0 (
    echo ✅ Node.js já está instalado
    node --version
) else (
    echo ❌ Node.js não encontrado
    echo 📦 Baixando Node.js...
    
    powershell -Command "Invoke-WebRequest -Uri 'https://nodejs.org/dist/v20.11.0/node-v20.11.0-x64.msi' -OutFile 'node-installer.msi'"
    if exist node-installer.msi (
        echo 🔧 Instalando Node.js...
        msiexec /i node-installer.msi /quiet /norestart
        echo Aguarde a instalação...
        timeout /t 30 /nobreak >nul
        
        echo ✅ Node.js instalado
        del node-installer.msi
        
        echo 🔄 Atualizando variáveis de ambiente...
        setx PATH "%PATH%;C:\Program Files\nodejs" /M
    ) else (
        echo ❌ Falha ao baixar Node.js
        echo 📝 Baixe manualmente em: https://nodejs.org
        pause
        exit /b 1
    )
)
echo.

echo [3/6] Verificando npm...
where npm >nul 2>nul
if %errorlevel% equ 0 (
    echo ✅ npm já está instalado
    npm --version
) else (
    echo ❌ npm não encontrado
    echo 📦 npm deve vir com Node.js
)
echo.

echo [4/6] Instalando dependências do projeto...
if exist package.json (
    echo 📦 Instalando pacotes...
    npm install
    if %errorlevel% equ 0 (
        echo ✅ Dependências instaladas com sucesso
    ) else (
        echo ❌ Erro ao instalar dependências
        pause
        exit /b 1
    )
) else (
    echo ❌ Arquivo package.json não encontrado
    pause
    exit /b 1
)
echo.

echo [5/6] Configurando Supabase...
if exist .env.local (
    echo ✅ Arquivo .env.local já existe
) else (
    echo 📝 Criando arquivo .env.local...
    copy .env.example .env.local >nul 2>nul
    if exist .env.local (
        echo ✅ Arquivo .env.local criado
    ) else (
        echo ⚠️ Não foi possível criar .env.local
    )
)
echo.

echo [6/6] Verificando instalação...
echo 🔍 Testando Node.js...
node -e "console.log('✅ Node.js funcionando')"
if %errorlevel% equ 0 (
    echo ✅ Node.js testado com sucesso
) else (
    echo ❌ Problema com Node.js
)

echo 🔍 Testando npm...
npm --version >nul 2>nul
if %errorlevel% equ 0 (
    echo ✅ npm testado com sucesso
) else (
    echo ❌ Problema com npm
)

echo.
echo ========================================
echo  CONFIGURAÇÃO CONCLUÍDA!
echo ========================================
echo.
echo 📋 PRÓXIMOS PASSOS:
echo 1. Execute o schema do banco de dados:
echo    npm run setup:direct
echo.
echo 2. Inicie o servidor de desenvolvimento:
echo    npm run dev
echo.
echo 3. Acesse a aplicação:
echo    http://localhost:3000
echo.
echo 4. Use as credenciais de teste:
echo    Email: admin@ipig.org
echo    Senha: admin123
echo.
pause
