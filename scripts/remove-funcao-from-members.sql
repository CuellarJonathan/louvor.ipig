-- Script para remover os campos 'funcao' e 'funcao_geral' da tabela members
-- A função específica em cada escala fica apenas em setlist_members.funcao
-- Não há mais função geral de referência na tabela members

-- 1. Primeiro, dropar views que dependem da tabela members
DROP VIEW IF EXISTS member_participation_stats;

-- 2. Remover a coluna 'funcao' da tabela members se existir
ALTER TABLE members DROP COLUMN IF EXISTS funcao;

-- 3. Remover a coluna 'funcao_geral' da tabela members se existir
ALTER TABLE members DROP COLUMN IF EXISTS funcao_geral;

-- 4. Garantir que a coluna 'instrumentos' existe
ALTER TABLE members 
ADD COLUMN IF NOT EXISTS instrumentos TEXT[] DEFAULT ARRAY['Vocalista']::TEXT[];

-- 5. Recriar a view member_participation_stats sem referência a funcao_geral
CREATE OR REPLACE VIEW member_participation_stats AS
SELECT 
  m.id,
  m.name,
  m.instrumentos,
  COUNT(DISTINCT sm.setlist_id) as vezes_participou,
  MIN(sl.service_date) as primeira_participacao,
  MAX(sl.service_date) as ultima_participacao,
  ARRAY_AGG(DISTINCT sm.funcao) as funcoes_exercidas_escalas
FROM members m
LEFT JOIN setlist_members sm ON m.id = sm.member_id
LEFT JOIN setlists sl ON sm.setlist_id = sl.id
WHERE m.is_active = TRUE
GROUP BY m.id, m.name, m.instrumentos;

-- 6. Verificar a estrutura atual da tabela members
SELECT 
  column_name, 
  data_type, 
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_name = 'members'
ORDER BY ordinal_position;

-- 7. Mostrar alguns dados de exemplo
SELECT 
  id, 
  name, 
  instrumentos,
  is_active
FROM members 
LIMIT 10;

-- 8. Verificar dados em setlist_members
SELECT 
  COUNT(*) as total_registros,
  COUNT(DISTINCT member_id) as membros_unicos,
  COUNT(DISTINCT setlist_id) as escalas_unicas,
  ARRAY_AGG(DISTINCT funcao) as funcoes_distintas
FROM setlist_members;

-- 9. Mensagem de conclusão
SELECT '✅ Estrutura atualizada com sucesso!' as status,
       'Campos funcao e funcao_geral removidos da tabela members' as detalhe_1,
       'Use apenas setlist_members.funcao para função por escala' as detalhe_2,
       'Não há mais função geral de referência na tabela members' as detalhe_3;
