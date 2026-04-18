-- Script para mover a função de members para setlist_members
-- e remover o campo role não utilizado

-- 1. Primeiro, adicionar coluna funcao na tabela setlist_members
ALTER TABLE setlist_members 
ADD COLUMN IF NOT EXISTS funcao TEXT NOT NULL DEFAULT 'Integrante' 
CHECK (funcao IN ('Integrante', 'Vice-líder', 'Líder'));

-- 2. Copiar os valores de role para funcao (se houver dados)
-- Nota: Esta conversão é aproximada, ajuste conforme necessário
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

-- 5. Atualizar a view member_participation_stats para usar funcao
DROP VIEW IF EXISTS member_participation_stats;

CREATE OR REPLACE VIEW member_participation_stats AS
SELECT 
  m.id,
  m.name,
  m.instrument,
  COUNT(DISTINCT sm.setlist_id) as times_participated,
  MIN(sl.service_date) as first_participation,
  MAX(sl.service_date) as last_participation,
  -- Lista de funções exercidas (agrupadas)
  ARRAY_AGG(DISTINCT sm.funcao) as funcoes_exercidas
FROM members m
LEFT JOIN setlist_members sm ON m.id = sm.member_id
LEFT JOIN setlists sl ON sm.setlist_id = sl.id
WHERE m.is_active = TRUE
GROUP BY m.id, m.name, m.instrument;

-- 6. Atualizar a tabela members para ter instrumentos como array (se ainda não tiver)
-- Primeiro verificar se a coluna instrumentos já existe
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'members' AND column_name = 'instrumentos'
  ) THEN
    -- Adicionar coluna instrumentos como array
    ALTER TABLE members 
    ADD COLUMN instrumentos TEXT[] DEFAULT ARRAY['Vocalista']::TEXT[];
    
    -- Copiar valores da coluna instrument para instrumentos
    UPDATE members 
    SET instrumentos = ARRAY[
      CASE instrument
        WHEN 'vocal' THEN 'Vocalista'
        WHEN 'guitar' THEN 'Violão'
        WHEN 'bass' THEN 'Baixo'
        WHEN 'drums' THEN 'Bateria'
        WHEN 'keyboard' THEN 'Teclado'
        WHEN 'violin' THEN 'Violino'
        WHEN 'cello' THEN 'Violoncelo'
        WHEN 'saxophone' THEN 'Saxofone'
        WHEN 'trumpet' THEN 'Trompete'
        ELSE 'Outro'
      END
    ];
    
    -- Remover a coluna instrument antiga
    ALTER TABLE members 
    DROP COLUMN IF EXISTS instrument;
  END IF;
END $$;

-- 7. Adicionar coluna funcao na tabela members (opcional, para referência geral)
-- Esta coluna será usada apenas como referência geral, não para escalas específicas
ALTER TABLE members 
ADD COLUMN IF NOT EXISTS funcao_geral TEXT DEFAULT 'Integrante' 
CHECK (funcao_geral IN ('Integrante', 'Vice-líder', 'Líder'));

-- 8. Atualizar dados de exemplo (se existirem)
UPDATE members 
SET funcao_geral = 'Líder' 
WHERE name LIKE '%João%' OR name LIKE '%leader%';

UPDATE members 
SET funcao_geral = 'Vice-líder' 
WHERE name LIKE '%Maria%' OR name LIKE '%vice%';

-- 9. Recriar índices se necessário
CREATE INDEX IF NOT EXISTS idx_members_instrumentos ON members USING GIN(instrumentos);
CREATE INDEX IF NOT EXISTS idx_members_funcao_geral ON members(funcao_geral);
CREATE INDEX IF NOT EXISTS idx_setlist_members_funcao ON setlist_members(funcao);

-- 10. Comentários explicativos
COMMENT ON COLUMN setlist_members.funcao IS 'Função específica do integrante nesta escala (Integrante, Vice-líder, Líder)';
COMMENT ON COLUMN members.funcao_geral IS 'Função geral do integrante no ministério (referência, não usada em escalas)';
COMMENT ON COLUMN members.instrumentos IS 'Array de instrumentos que o integrante toca';

-- Mensagem de conclusão
SELECT '✅ Estrutura atualizada com sucesso!' as status;