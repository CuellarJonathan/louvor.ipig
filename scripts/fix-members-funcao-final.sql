-- Script final para corrigir estrutura de membros
-- Copie e cole TODO este script no SQL Editor do Supabase

-- 1. Adicionar coluna funcao em setlist_members
ALTER TABLE setlist_members 
ADD COLUMN IF NOT EXISTS funcao TEXT NOT NULL DEFAULT 'Integrante' 
CHECK (funcao IN ('Integrante', 'Vice-líder', 'Líder'));

-- 2. Remover colunas obsoletas se existirem
ALTER TABLE setlist_members DROP COLUMN IF EXISTS role;
ALTER TABLE members DROP COLUMN IF EXISTS role;
ALTER TABLE members DROP COLUMN IF EXISTS instrument;

-- 3. Atualizar view de estatísticas
DROP VIEW IF EXISTS member_participation_stats;

CREATE OR REPLACE VIEW member_participation_stats AS
SELECT 
  m.id,
  m.name,
  m.instrumentos,
  COUNT(DISTINCT sm.setlist_id) as times_participated,
  MIN(sl.service_date) as first_participation,
  MAX(sl.service_date) as last_participation,
  ARRAY_AGG(DISTINCT sm.funcao) as funcoes_exercidas
FROM members m
LEFT JOIN setlist_members sm ON m.id = sm.member_id
LEFT JOIN setlists sl ON sm.setlist_id = sl.id
WHERE m.is_active = TRUE
GROUP BY m.id, m.name, m.instrumentos;

-- 4. Adicionar coluna instrumentos se não existir
ALTER TABLE members 
ADD COLUMN IF NOT EXISTS instrumentos TEXT[] DEFAULT ARRAY['Vocalista']::TEXT[];

-- 5. Adicionar coluna funcao_geral se não existir
ALTER TABLE members 
ADD COLUMN IF NOT EXISTS funcao_geral TEXT DEFAULT 'Integrante' 
CHECK (funcao_geral IN ('Integrante', 'Vice-líder', 'Líder'));

-- 6. Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_members_instrumentos ON members USING GIN(instrumentos);
CREATE INDEX IF NOT EXISTS idx_members_funcao_geral ON members(funcao_geral);
CREATE INDEX IF NOT EXISTS idx_setlist_members_funcao ON setlist_members(funcao);

-- 7. Mensagem de conclusão
SELECT '✅ Estrutura atualizada com sucesso!' as status;