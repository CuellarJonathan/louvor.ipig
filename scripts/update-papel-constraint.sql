-- Script para atualizar constraint da coluna papel na tabela setlist_members
-- Permitir instrumentos específicos além dos papéis genéricos

-- 1. Primeiro dropar a constraint existente
ALTER TABLE setlist_members 
DROP CONSTRAINT IF EXISTS setlist_members_papel_check;

-- 2. Adicionar nova constraint com valores atualizados
-- Nota: Removemos a constraint CHECK para permitir qualquer texto
-- A validação será feita no aplicativo
-- ALTER TABLE setlist_members 
-- ADD CONSTRAINT setlist_members_papel_check 
--   CHECK (true); -- Permite qualquer valor

-- 2.1 Alternativa: Se quiser manter alguma validação, pode usar uma constraint mais flexível
-- Mas para simplificar, vamos remover a constraint completamente
ALTER TABLE setlist_members 
DROP CONSTRAINT IF EXISTS setlist_members_papel_check;

-- 3. Verificar a alteração
SELECT 
  tc.table_name, 
  tc.constraint_name, 
  tc.constraint_type,
  cc.check_clause
FROM information_schema.table_constraints tc
JOIN information_schema.check_constraints cc 
  ON tc.constraint_name = cc.constraint_name
WHERE tc.table_name = 'setlist_members' 
  AND tc.constraint_type = 'CHECK';

-- 4. Testar com alguns inserts (opcional)
-- INSERT INTO setlist_members (setlist_id, member_id, papel) VALUES
--   ('00000000-0000-0000-0000-000000000000', '11111111-1111-1111-1111-111111111111', 'Teclado'),
--   ('00000000-0000-0000-0000-000000000000', '22222222-2222-2222-2222-222222222222', 'Violão'),
--   ('00000000-0000-0000-0000-000000000000', '33333333-3333-3333-3333-333333333333', 'Bateria');

-- 5. Mostrar dados atuais para referência
SELECT id, setlist_id, member_id, papel, created_at 
FROM setlist_members 
LIMIT 10;
