# Configuração do Vercel

Para que a aplicação funcione no Vercel, você precisa configurar as seguintes variáveis de ambiente no painel do Vercel:

## Variáveis de Ambiente Obrigatórias

1. **NEXT_PUBLIC_SUPABASE_URL**
   - Valor: `https://mvgkeyrnriajykfkrqcy.supabase.co`
   - Tipo: Pública (pode ser acessada pelo frontend)

2. **NEXT_PUBLIC_SUPABASE_ANON_KEY**
   - Valor: `sb_publishable_0x6UmHyGHVxG1D0qs8rmPw_Af2HlCHj`
   - Tipo: Pública (pode ser acessada pelo frontend)

3. **SUPABASE_SERVICE_KEY** (opcional para produção)
   - Valor: `sb_secret_VhYyNqw1KTf06j49rhCIKA_ALdFuTuI`
   - Tipo: Privada (NÃO pode ser acessada pelo frontend)
   - **Nota:** Esta chave só é necessária para scripts de configuração inicial

## Como Configurar no Vercel

1. Acesse https://vercel.com
2. Selecione seu projeto `louvor.ipig`
3. Vá em **Settings** → **Environment Variables**
4. Adicione cada variável conforme listado acima
5. Clique em **Save**

## Verificação

Após configurar as variáveis:

1. Faça um novo deploy ou aguarde o redeploy automático
2. Acesse a URL do seu projeto no Vercel
3. Verifique se a aplicação carrega corretamente

## Problemas Comuns

### 1. "Supabase client not initialized"
- **Causa:** Variáveis de ambiente não configuradas
- **Solução:** Configure todas as variáveis listadas acima

### 2. Erro 500 no Vercel
- **Causa:** Chave secreta exposta no frontend
- **Solução:** Certifique-se de que `SUPABASE_SERVICE_KEY` está marcada como **Privada**

### 3. Banco de dados não acessível
- **Causa:** RLS (Row Level Security) não configurado
- **Solução:** Execute o schema do banco:
  ```bash
  npm run setup:direct
  ```
  Ou execute manualmente o arquivo `db/schema.sql` no SQL Editor do Supabase

## Teste Local

Para testar localmente antes do deploy:

1. Certifique-se de que o arquivo `.env.local` existe com as variáveis
2. Execute:
   ```bash
   npm run dev
   ```
3. Acesse: http://localhost:3000

## Contato

Se ainda tiver problemas, verifique:
- Logs do Vercel em **Deployments** → selecione o deploy → **Logs**
- Console do navegador para erros de frontend
- Console do Supabase para erros de banco de dados