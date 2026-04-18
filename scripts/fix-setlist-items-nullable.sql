-- Script para corrigir a tabela setlist_items permitindo song_id NULL quando for medley
-- e medley_id NULL quando for música normal

-- Primeiro, remover a constraint NOT NULL da coluna song_id
ALTER TABLE setlist_items 
ALTER COLUMN song_id DROP NOT NULL;

-- Adicionar constraint CHECK para garantir que pelo menos um dos IDs esteja preenchido
ALTER TABLE setlist_items 
ADD CONSTRAINT check_song_or_medley 
CHECK (
  (item_type = 'normal' AND song_id IS NOT NULL AND medley_id IS NULL) OR
  (item_type = 'medley' AND medley_id IS NOT NULL AND song_id IS NULL)
);

-- Adicionar comentário explicativo
COMMENT ON CONSTRAINT check_song_or_medley ON setlist_items IS 
'Garante que: 
1. Para itens normais: song_id preenchido, medley_id NULL
2. Para medleys: medley_id preenchido, song_id NULL';

-- Atualizar registros existentes se necessário
-- Se houver registros com item_type = 'medley' mas song_id preenchido, corrigir
UPDATE setlist_items 
SET song_id = NULL 
WHERE item_type = 'medley' AND song_id IS NOT NULL;

-- Se houver registros com item_type = 'normal' mas medley_id preenchido, corrigir
UPDATE setlist_items 
SET medley_id = NULL 
WHERE item_type = 'normal' AND medley_id IS NOT NULL;