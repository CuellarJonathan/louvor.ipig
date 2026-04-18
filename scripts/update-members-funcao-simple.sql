-- Script simplificado para mover a função de members para setlist_members
-- Copie e cole este script no SQL Editor do Supabase

-- 1. Adicionar coluna funcao na tabela setlist_members
ALTER TABLE setlist_members 
ADD COLUMN IF NOT EXISTS funcao TEXT NOT NULL DEFAULT 'Integrante' 
CHECK (funcao IN ('Integrante', 'Vice-líder', 'Líder'));

-- 2. Copiar valores de role para funcao (se houver dados)
UPDATE setlist_members 
SET funcao = CASE 
  WHEN role = 'leader' THEN 'Líder'
  WHEN role = 'vocalist' THEN 'Integrante'
  WHEN role = 'musician' THEN 'Integrante'
  WHEN role = 'technician' THEN 'Integrante'
  WHEN role = 'backup' THEN 'Integrante'
  ELSE 'Integrante'
END;

-- 3. Remover a coluna role de setlist_members
ALTER TABLE setlist_members 
DROP COLUMN IF EXISTS role;

-- 4. Remover a coluna role de members (campo não utilizado)
ALTER TABLE members 
DROP COLUMN IF EXISTS role;

-- 5. Atualizar a view member_participation_stats
DROP VIEW IF EXISTS member_participation_stats;

CREATE OR REPLACE VIEW member_participation_stats AS
SELECT 
  m.id,
  m.name,
  m.instrument,
  COUNT(DISTINCT sm.setlist_id) as times_participated,
  MIN(sl.service_date) as first_participation,
  MAX(sl.service_date) as last_participation,
  ARRAY_AGG(DISTINCT sm.funcao) as funcoes_exercidas
FROM members m
LEFT JOIN setlist_members sm ON m.id = sm.member_id
LEFT JOIN setlists sl ON sm.setlist_id = sl.id
WHERE m.is_active = TRUE
GROUP BY m.id, m.name, m.instrument;

-- 6. Verificar se já temos instrumentos como array
-- Se não tiver, execute estes comandos separadamente:

-- Primeiro, adicionar coluna instrumentos
-- ALTER TABLE members 
-- ADD COLUMN instrumentos TEXT[] DEFAULT ARRAY['Vocalista']::TEXT[];

-- Depois, copiar valores (ajuste conforme seus dados)
-- UPDATE members 
-- SET instrumentos = ARRAY[
--   CASE instrument
--     WHEN 'vocal' THEN 'Vocalista'
--     WHEN 'guitar' THEN 'Violão'
--     WHEN 'bass' THEN 'Baixo'
--     WHEN 'drums' THEN 'Bateria'
--     WHEN 'keyboard' THEN 'Teclado'
--     WHEN 'violin' THEN 'Violino'
--     WHEN 'cello' THEN 'Violoncelo'
--     WHEN 'saxophone' THEN 'Saxofone'
--     WHEN 'trumpet' THEN 'Trompete'
--     ELSE 'Outro'
--   END
-- ];

-- Finalmente, remover a coluna instrument antiga (opcional)
-- ALTER TABLE members 
-- DROP COLUMN IF EXISTS instrument;

-- 7. Adicionar coluna funcao_geral na tabela members (opcional)
ALTER TABLE members 
ADD COLUMN IF NOT EXISTS funcao_geral TEXT DEFAULT 'Integrante' 
CHECK (funcao_geral IN ('Integrante', 'Vice-líder', 'Líder'));

-- 8. Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_members_instrumentos ON members USING GIN(instrumentos);
CREATE INDEX IF NOT EXISTS idx_members_funcao_geral ON members(funcao_geral);
CREATE INDEX IF NOT EXISTS idx_setlist_members_funcao ON setlist_members(funcao);

-- Mensagem de conclusão
SELECT '✅ Estrutura atualizada com sucesso!' as status;