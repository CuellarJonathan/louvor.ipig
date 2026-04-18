# Instruções para Remover Constraint UNIQUE da Tabela setlist_members

## Problema
Ao tentar adicionar o mesmo integrante com múltiplos papéis na mesma escala, ocorre o erro:
```
Erro ao criar escala: duplicate key value violates unique constraint "setlist_members_setlist_id_member_id_key"
```

## Solução
Precisamos remover a constraint UNIQUE que impede que um mesmo integrante seja adicionado mais de uma vez à mesma escala.

## Passos para Executar

### 1. Acessar o SQL Editor do Supabase
1. Acesse o [Dashboard do Supabase](https://supabase.com/dashboard)
2. Selecione o projeto: `mvgkeyrnriajykfkrqcy`
3. No menu lateral, clique em **"SQL Editor"**
4. Clique em **"New query"**

### 2. Executar o Script SQL
Copie e cole o seguinte código SQL no editor:

```sql
-- Script para remover a constraint UNIQUE da tabela setlist_members
-- Isso permitirá que um mesmo integrante tenha múltiplos papéis na mesma escala

-- 1. Primeiro, dropar a view que depende da tabela setlist_members
DROP VIEW IF EXISTS member_participation_stats;

-- 2. Remover a constraint UNIQUE existente
ALTER TABLE setlist_members 
DROP CONSTRAINT IF EXISTS setlist_members_setlist_id_member_id_key;

-- 3. Adicionar uma nova constraint UNIQUE que inclui o papel para evitar duplicatas exatas
--    (opcional, mas recomendado para evitar entradas idênticas)
ALTER TABLE setlist_members 
ADD CONSTRAINT setlist_members_setlist_id_member_id_papel_key 
UNIQUE(setlist_id, member_id, papel);

-- 4. Recriar a view member_participation_stats
CREATE OR REPLACE VIEW member_participation_stats AS
SELECT 
  m.id,
  m.name,
  m.instrumentos,
  m.funcao,
  COUNT(DISTINCT sm.setlist_id) as vezes_participou,
  MIN(sl.service_date) as primeira_participacao,
  MAX(sl.service_date) as ultima_participacao
FROM members m
LEFT JOIN setlist_members sm ON m.id = sm.member_id
LEFT JOIN setlists sl ON sm.setlist_id = sl.id
WHERE m.is_active = TRUE
GROUP BY m.id, m.name, m.instrumentos, m.funcao;

-- 5. Verificar a estrutura atual da tabela
SELECT 
  tc.table_name, 
  tc.constraint_name, 
  tc.constraint_type,
  cc.column_name
FROM information_schema.table_constraints tc
JOIN information_schema.constraint_column_usage cc 
  ON tc.constraint_name = cc.constraint_name
WHERE tc.table_name = 'setlist_members'
  AND tc.constraint_type IN ('UNIQUE', 'PRIMARY KEY')
ORDER BY tc.constraint_name;

-- 6. Mostrar algumas linhas de exemplo da tabela
SELECT 
  id, 
  setlist_id, 
  member_id, 
  papel, 
  created_at 
FROM setlist_members 
LIMIT 10;
```

### 3. Executar o Script
1. Clique no botão **"Run"** (ou pressione `Ctrl+Enter`)
2. Aguarde a execução completa
3. Verifique se não há erros na execução

### 4. Verificar a Execução
Após executar, você verá:
- Confirmação de que a view foi recriada
- Lista das constraints da tabela `setlist_members`
- 10 linhas de exemplo da tabela

## O que o Script Faz

1. **Remove a view existente** que depende da tabela (necessário para alterar a estrutura)
2. **Remove a constraint UNIQUE antiga** que impedia múltiplas entradas do mesmo integrante
3. **Adiciona uma nova constraint UNIQUE** que inclui o campo `papel`, permitindo:
   - Mesmo integrante na mesma escala com papéis diferentes
   - Impede entradas idênticas (mesmo integrante, mesma escala, mesmo papel)
4. **Recria a view** de estatísticas com a nova estrutura
5. **Verifica a estrutura** atual da tabela
6. **Mostra dados de exemplo** para confirmar a alteração

## Benefícios da Nova Estrutura

- ✅ **Flexibilidade**: Um integrante pode ter múltiplos papéis na mesma escala
- ✅ **Controle**: Impede entradas duplicadas exatas (mesmo integrante + mesma escala + mesmo papel)
- ✅ **Estatísticas**: A view de estatísticas continua funcionando corretamente
- ✅ **Compatibilidade**: Não quebra funcionalidades existentes

## Teste Após a Execução

Após executar o script, teste a funcionalidade:

1. **Crie uma nova escala** e adicione o mesmo integrante com papéis diferentes
2. **Edite uma escala existente** e adicione múltiplos papéis para o mesmo integrante
3. **Verifique se não há mais o erro** de constraint UNIQUE

## Arquivo do Script
O script completo também está disponível em:
`scripts/remove-setlist-members-unique-constraint.sql`

## Suporte
Se encontrar problemas:
1. Verifique se está conectado ao projeto correto no Supabase
2. Confirme que tem permissões de administrador
3. Verifique os logs de erro no SQL Editor
4. Execute os comandos um por um se necessário