# Instruções para Corrigir o Erro de Constraint

## Problema
Erro ao adicionar integrante: `new row for relation "setlist_members" violates check constraint "setlist_members_papel_check"`

## Causa
A tabela `setlist_members` tem uma constraint CHECK na coluna `papel` que só permite os valores:
- 'Vocalista'
- 'Instrumentista' 
- 'Técnico'
- 'Reserva'

Mas o sistema agora usa instrumentos específicos como:
- 'Teclado', 'Violão', 'Guitarra', 'Baixo', 'Bateria', etc.
- E também permite instrumentos customizados quando seleciona "Outro"

## Solução
Precisamos remover ou atualizar a constraint no banco de dados.

### Método 1: Executar SQL Manualmente (Recomendado)

1. Acesse o **SQL Editor do Supabase**:
   - https://supabase.com/dashboard/project/mvgkeyrnriajykfkrqcy/sql

2. Copie e execute o seguinte SQL:

```sql
-- Remover a constraint existente
ALTER TABLE setlist_members 
DROP CONSTRAINT IF EXISTS setlist_members_papel_check;
```

3. (Opcional) Se quiser manter alguma validação básica, pode adicionar uma nova constraint:

```sql
-- Adicionar nova constraint mais flexível
ALTER TABLE setlist_members 
ADD CONSTRAINT setlist_members_papel_check 
  CHECK (papel IS NOT NULL AND length(papel) > 0);
```

### Método 2: Usar o Script Atualizado

O arquivo `scripts/update-members-structure.sql` já foi atualizado para remover a constraint antiga e não adicionar uma nova. Se você ainda não executou este script atualizado, pode executá-lo novamente.

### Método 3: Executar via Linha de Comando

Se tiver o Supabase CLI instalado:

```bash
supabase db execute --file scripts/update-papel-constraint.sql
```

## Verificação

Após executar o SQL, verifique se a constraint foi removida:

```sql
-- Verificar constraints da tabela
SELECT 
  tc.table_name, 
  tc.constraint_name, 
  tc.constraint_type
FROM information_schema.table_constraints tc
WHERE tc.table_name = 'setlist_members';
```

## Teste

Após a correção, teste a funcionalidade:

1. Acesse `http://localhost:3002/setlists/new`
2. Tente adicionar um integrante com instrumento específico (ex: 'Teclado')
3. Tente adicionar um integrante com instrumento customizado (selecionar "Outro" e digitar)

O erro não deve mais ocorrer.

## Notas

- A validação dos valores permitidos agora é feita no aplicativo (frontend)
- O sistema continuará funcionando normalmente
- Não há risco de perda de dados
