-- Script corrigido para mover a função de members para setlist_members
-- Verifica existência de colunas antes de operações

-- 1. Primeiro, verificar se a coluna funcao já existe em setlist_members
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'setlist_members' AND column_name = 'funcao'
  ) THEN
    -- Adicionar coluna funcao na tabela setlist_members
    ALTER TABLE setlist_members 
    ADD COLUMN funcao TEXT NOT NULL DEFAULT 'Integrante' 
    CHECK (funcao IN ('Integrante', 'Vice-líder', 'Líder'));
    
    RAISE NOTICE '✅ Coluna funcao adicionada a setlist_members';
  ELSE
    RAISE NOTICE 'ℹ️ Coluna funcao já existe em setlist_members';
  END IF;
END $$;

-- 2. Verificar se a coluna role existe em setlist_members antes de tentar copiar valores
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'setlist_members' AND column_name = 'role'
  ) THEN
    -- Copiar valores de role para funcao (se houver dados)
    UPDATE setlist_members 
    SET funcao = CASE 
      WHEN role = 'leader' THEN 'Líder'
      WHEN role = 'vocalist' THEN 'Integrante'
      WHEN role = 'musician' THEN 'Integrante'
      WHEN role = 'technician' THEN 'Integrante'
      WHEN role = 'backup' THEN 'Integrante'
      ELSE 'Integrante'
    END;
    
    RAISE NOTICE '✅ Valores de role copiados para funcao';
  ELSE
    RAISE NOTICE 'ℹ️ Coluna role não existe em setlist_members, pulando cópia';
  END IF;
END $$;

-- 3. Remover a coluna role de setlist_members se existir
ALTER TABLE setlist_members 
DROP COLUMN IF EXISTS role;

-- 4. Remover a coluna role de members se existir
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
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'members' AND column_name = 'instrumentos'
  ) THEN
    -- Adicionar coluna instrumentos como array
    ALTER TABLE members 
    ADD COLUMN instrumentos TEXT[] DEFAULT ARRAY['Vocalista']::TEXT[];
    
    RAISE NOTICE '✅ Coluna instrumentos adicionada a members';
    
    -- Verificar se a coluna instrument existe para copiar valores
    IF EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_name = 'members' AND column_name = 'instrument'
    ) THEN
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
      
      RAISE NOTICE '✅ Valores de instrument copiados para instrumentos';
    ELSE
      RAISE NOTICE 'ℹ️ Coluna instrument não existe em members, mantendo valores padrão';
    END IF;
  ELSE
    RAISE NOTICE 'ℹ️ Coluna instrumentos já existe em members';
  END IF;
END $$;

-- 7. Adicionar coluna funcao_geral na tabela members (opcional)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'members' AND column_name = 'funcao_geral'
  ) THEN
    ALTER TABLE members 
    ADD COLUMN funcao_geral TEXT DEFAULT 'Integrante' 
    CHECK (funcao_geral IN ('Integrante', 'Vice-líder', 'Líder'));
    
    RAISE NOTICE '✅ Coluna funcao_geral adicionada a members';
  ELSE
    RAISE NOTICE 'ℹ️ Coluna funcao_geral já existe em members';
  END IF;
END $$;

-- 8. Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_members_instrumentos ON members USING GIN(instrumentos);
CREATE INDEX IF NOT EXISTS idx_members_funcao_geral ON members(funcao_geral);
CREATE INDEX IF NOT EXISTS idx_setlist_members_funcao ON setlist_members(funcao);

-- 9. Comentários explicativos
COMMENT ON COLUMN setlist_members.funcao IS 'Função específica do integrante nesta escala (Integrante, Vice-líder, Líder)';
COMMENT ON COLUMN members.funcao_geral IS 'Função geral do integrante no ministério (referência, não usada em escalas)';
COMMENT ON COLUMN members.instrumentos IS 'Array de instrumentos que o integrante toca';

-- Mensagem de conclusão
SELECT '✅ Estrutura atualizada com sucesso!' as status;