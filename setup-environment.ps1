# CONFIGURAÇÃO DO AMBIENTE DE DESENVOLVIMENTO
# Sistema de Louvor IPIG

Write-Host "========================================" -ForegroundColor Cyan
Write-Host " CONFIGURAÇÃO DO AMBIENTE DE DESENVOLVIMENTO" -ForegroundColor Cyan
Write-Host " Sistema de Louvor IPIG" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar se está executando como administrador
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    Write-Host "⚠️  Este script requer privilégios de administrador" -ForegroundColor Yellow
    Write-Host "📝 Execute como administrador:"
    Write-Host "  1. Clique com botão direito no PowerShell"
    Write-Host "  2. Selecione 'Executar como administrador'"
    Write-Host "  3. Execute: .\setup-environment.ps1"
    pause
    exit 1
}

Write-Host "[1/6] Verificando sistema..." -ForegroundColor Green
Write-Host "Sistema Operacional: Windows"
Write-Host "Diretório Atual: $(Get-Location)"
Write-Host ""

Write-Host "[2/6] Verificando Node.js..." -ForegroundColor Green
$nodePath = Get-Command node -ErrorAction SilentlyContinue
if ($nodePath) {
    Write-Host "✅ Node.js já está instalado" -ForegroundColor Green
    node --version
} else {
    Write-Host "❌ Node.js não encontrado" -ForegroundColor Red
    Write-Host "📦 Baixando Node.js..." -ForegroundColor Yellow
    
    $nodeUrl = "https://nodejs.org/dist/v20.11.0/node-v20.11.0-x64.msi"
    $installerPath = "$env:TEMP\node-installer.msi"
    
    try {
        Write-Host "⬇️  Baixando instalador..." -ForegroundColor Yellow
        Invoke-WebRequest -Uri $nodeUrl -OutFile $installerPath
        
        if (Test-Path $installerPath) {
            Write-Host "🔧 Instalando Node.js..." -ForegroundColor Yellow
            Start-Process msiexec.exe -Wait -ArgumentList "/i `"$installerPath`" /quiet /norestart"
            
            Write-Host "⏳ Aguardando instalação..." -ForegroundColor Yellow
            Start-Sleep -Seconds 30
            
            Write-Host "✅ Node.js instalado" -ForegroundColor Green
            Remove-Item $installerPath -Force
            
            # Atualizar PATH
            Write-Host "🔄 Atualizando variáveis de ambiente..." -ForegroundColor Yellow
            $nodePath = "C:\Program Files\nodejs"
            $currentPath = [Environment]::GetEnvironmentVariable("Path", "Machine")
            if ($currentPath -notlike "*$nodePath*") {
                [Environment]::SetEnvironmentVariable("Path", "$currentPath;$nodePath", "Machine")
            }
            
            # Recarregar PATH na sessão atual
            $env:Path = [Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [Environment]::GetEnvironmentVariable("Path", "User")
        } else {
            Write-Host "❌ Falha ao baixar Node.js" -ForegroundColor Red
            Write-Host "📝 Baixe manualmente em: https://nodejs.org" -ForegroundColor Yellow
            pause
            exit 1
        }
    } catch {
        Write-Host "❌ Erro durante a instalação: $_" -ForegroundColor Red
        Write-Host "📝 Instale Node.js manualmente: https://nodejs.org" -ForegroundColor Yellow
        pause
        exit 1
    }
}
Write-Host ""

Write-Host "[3/6] Verificando npm..." -ForegroundColor Green
$npmPath = Get-Command npm -ErrorAction SilentlyContinue
if ($npmPath) {
    Write-Host "✅ npm já está instalado" -ForegroundColor Green
    npm --version
} else {
    Write-Host "❌ npm não encontrado" -ForegroundColor Red
    Write-Host "📦 npm deve vir com Node.js" -ForegroundColor Yellow
}
Write-Host ""

Write-Host "[4/6] Instalando dependências do projeto..." -ForegroundColor Green
if (Test-Path "package.json") {
    Write-Host "📦 Instalando pacotes..." -ForegroundColor Yellow
    try {
        npm install
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ Dependências instaladas com sucesso" -ForegroundColor Green
        } else {
            Write-Host "❌ Erro ao instalar dependências" -ForegroundColor Red
            pause
            exit 1
        }
    } catch {
        Write-Host "❌ Erro: $_" -ForegroundColor Red
        pause
        exit 1
    }
} else {
    Write-Host "❌ Arquivo package.json não encontrado" -ForegroundColor Red
    pause
    exit 1
}
Write-Host ""

Write-Host "[5/6] Configurando Supabase..." -ForegroundColor Green
if (Test-Path ".env.local") {
    Write-Host "✅ Arquivo .env.local já existe" -ForegroundColor Green
} else {
    Write-Host "📝 Criando arquivo .env.local..." -ForegroundColor Yellow
    if (Test-Path ".env.example") {
        Copy-Item ".env.example" ".env.local" -Force
        Write-Host "✅ Arquivo .env.local criado" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Não foi possível criar .env.local (arquivo .env.example não encontrado)" -ForegroundColor Yellow
    }
}
Write-Host ""

Write-Host "[6/6] Verificando instalação..." -ForegroundColor Green
Write-Host "🔍 Testando Node.js..." -ForegroundColor Yellow
try {
    node -e "console.log('✅ Node.js funcionando')"
    Write-Host "✅ Node.js testado com sucesso" -ForegroundColor Green
} catch {
    Write-Host "❌ Problema com Node.js" -ForegroundColor Red
}

Write-Host "🔍 Testando npm..." -ForegroundColor Yellow
try {
    npm --version | Out-Null
    Write-Host "✅ npm testado com sucesso" -ForegroundColor Green
} catch {
    Write-Host "❌ Problema com npm" -ForegroundColor Red
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " CONFIGURAÇÃO CONCLUÍDA!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "📋 PRÓXIMOS PASSOS:" -ForegroundColor Yellow
Write-Host "1. Execute o schema do banco de dados:" -ForegroundColor White
Write-Host "   npm run setup:direct" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Inicie o servidor de desenvolvimento:" -ForegroundColor White
Write-Host "   npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Acesse a aplicação:" -ForegroundColor White
Write-Host "   http://localhost:3000" -ForegroundColor Gray
Write-Host ""
Write-Host "4. Use as credenciais de teste:" -ForegroundColor White
Write-Host "   Email: admin@ipig.org" -ForegroundColor Gray
Write-Host "   Senha: admin123" -ForegroundColor Gray
Write-Host ""
Write-Host "⚠️  IMPORTANTE:" -ForegroundColor Yellow
Write-Host "• Reinicie o terminal após a instalação" -ForegroundColor White
Write-Host "• Ou execute: refreshenv" -ForegroundColor White
Write-Host ""
pause
