-- Script para atualizar estrutura de integrantes conforme requisitos
-- Execute no SQL Editor do Supabase

-- 1. Primeiro, dropar a view que depende da coluna instrument
DROP VIEW IF EXISTS member_participation_stats;

-- 2. Primeiro remover a constraint antiga se existir
ALTER TABLE members 
DROP CONSTRAINT IF EXISTS members_role_check;

-- 3. Alterar tabela members para suportar múltiplos instrumentos
ALTER TABLE members 
ADD COLUMN IF NOT EXISTS instrumentos TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS funcao TEXT NOT NULL DEFAULT 'Integrante' 
  CHECK (funcao IN ('Integrante', 'Vice-líder', 'Líder'));

-- 4. Atualizar dados existentes (converter instrumento antigo para array)
UPDATE members 
SET instrumentos = ARRAY[instrument] 
WHERE instrument IS NOT NULL;

-- 5. Remover coluna antiga
ALTER TABLE members 
DROP COLUMN IF EXISTS instrument CASCADE;

-- 6. Primeiro adicionar a nova coluna papel na setlist_members
ALTER TABLE setlist_members 
ADD COLUMN IF NOT EXISTS papel TEXT DEFAULT 'Instrumentista';

-- 7. Atualizar dados existentes na setlist_members (usando a coluna role antiga)
UPDATE setlist_members 
SET papel = CASE 
  WHEN role = 'vocalist' THEN 'Vocalista'
  WHEN role = 'musician' THEN 'Instrumentista'
  WHEN role = 'technician' THEN 'Técnico'
  WHEN role = 'backup' THEN 'Reserva'
  WHEN role = 'leader' THEN 'Instrumentista'
  ELSE 'Instrumentista'
END;

-- 8. Remover coluna antiga role
ALTER TABLE setlist_members 
DROP COLUMN IF EXISTS role;

-- 9. Agora adicionar a constraint CHECK
ALTER TABLE setlist_members 
ALTER COLUMN papel SET NOT NULL,
ADD CONSTRAINT setlist_members_papel_check 
  CHECK (papel IN ('Vocalista', 'Instrumentista', 'Técnico', 'Reserva'));

-- 10. Recriar view member_participation_stats com nova estrutura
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

-- 8. Verificar alterações
SELECT 
  table_name, 
  column_name, 
  data_type,
  is_nullable
FROM information_schema.columns 
WHERE table_name IN ('members', 'setlist_members')
ORDER BY table_name, ordinal_position;

-- 9. Inserir dados de exemplo atualizados
INSERT INTO members (id, name, email, instrumentos, funcao) VALUES
  ('11111111-1111-1111-1111-111111111111', 'João Silva', 'joao@ipig.org', ARRAY['Teclado', 'Violão', 'Vocalista'], 'Líder'),
  ('22222222-2222-2222-2222-222222222222', 'Maria Santos', 'maria@ipig.org', ARRAY['Vocalista'], 'Vice-líder'),
  ('33333333-3333-3333-3333-333333333333', 'Pedro Oliveira', 'pedro@ipig.org', ARRAY['Bateria'], 'Integrante'),
  ('44444444-4444-4444-4444-444444444444', 'Ana Costa', 'ana@ipig.org', ARRAY['Teclado', 'Violino'], 'Integrante'),
  ('55555555-5555-5555-5555-555555555555', 'Carlos Souza', 'carlos@ipig.org', ARRAY['Baixo', 'Vocalista'], 'Integrante')
ON CONFLICT (email) DO UPDATE SET
  name = EXCLUDED.name,
  instrumentos = EXCLUDED.instrumentos,
  funcao = EXCLUDED.funcao;

-- 10. Mostrar dados atualizados
SELECT id, name, instrumentos, funcao FROM members ORDER BY name;
