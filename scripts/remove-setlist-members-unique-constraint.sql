-- Script para remover a constraint UNIQUE da tabela setlist_members
-- Isso permitirá que um mesmo integrante tenha múltiplos papéis na mesma escala
-- Execute no SQL Editor do Supabase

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