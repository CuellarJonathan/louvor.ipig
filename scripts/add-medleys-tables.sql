-- Script para adicionar tabelas de medleys ao sistema
-- Execute este script no Supabase SQL Editor ou via script de migração

-- Tabela para medleys (coleções reutilizáveis de músicas)
CREATE TABLE IF NOT EXISTS medleys (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  song_key TEXT, -- Tom principal da medley (opcional)
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID REFERENCES profiles(id) ON DELETE SET NULL
);

-- Tabela para vincular músicas a medleys
CREATE TABLE IF NOT EXISTS songs_medleys (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  medley_id UUID NOT NULL REFERENCES medleys(id) ON DELETE CASCADE,
  song_id UUID NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
  position INTEGER NOT NULL DEFAULT 0, -- Ordem das músicas na medley
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(medley_id, song_id, position)
);

-- Adicionar campo na tabela songs para indicar se é uma medley?
-- Não vamos adicionar, pois medleys são entidades separadas, não músicas individuais.
-- Em vez disso, podemos adicionar um campo na tabela setlist_items para referenciar medleys
-- Mas já temos item_type 'medley' e setlist_item_songs para medleys dentro de setlists.
-- Para manter compatibilidade, vamos adicionar uma coluna opcional em setlist_items para referenciar medleys reutilizáveis

ALTER TABLE setlist_items 
ADD COLUMN IF NOT EXISTS medley_id UUID REFERENCES medleys(id) ON DELETE SET NULL;

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_medleys_name ON medleys(name);
CREATE INDEX IF NOT EXISTS idx_medleys_created_by ON medleys(created_by);
CREATE INDEX IF NOT EXISTS idx_songs_medleys_medley_id ON songs_medleys(medley_id);
CREATE INDEX IF NOT EXISTS idx_songs_medleys_song_id ON songs_medleys(song_id);
CREATE INDEX IF NOT EXISTS idx_setlist_items_medley_id ON setlist_items(medley_id);

-- Habilitar RLS nas novas tabelas
ALTER TABLE medleys ENABLE ROW LEVEL SECURITY;
ALTER TABLE songs_medleys ENABLE ROW LEVEL SECURITY;

-- Policies para medleys
CREATE POLICY "Anyone can view medleys" ON medleys
  FOR SELECT USING (true);

CREATE POLICY "Only admins and users can insert medleys" ON medleys
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND user_role IN ('admin', 'user')
    )
  );

CREATE POLICY "Only admins and creators can update medleys" ON medleys
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND user_role = 'admin'
    ) OR created_by = auth.uid()
  );

CREATE POLICY "Only admins can delete medleys" ON medleys
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND user_role = 'admin')
  );

-- Policies para songs_medleys
CREATE POLICY "Anyone can view songs_medleys" ON songs_medleys
  FOR SELECT USING (true);

CREATE POLICY "Only admins and users can manage songs_medleys" ON songs_medleys
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND user_role IN ('admin', 'user')
    )
  );

-- Trigger para atualizar updated_at em medleys
CREATE TRIGGER update_medleys_updated_at BEFORE UPDATE ON medleys
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- View para estatísticas de medleys
CREATE OR REPLACE VIEW medley_stats AS
SELECT 
  m.id,
  m.name,
  m.description,
  m.song_key,
  COUNT(DISTINCT sm.id) as total_songs,
  COUNT(DISTINCT sl.id) as times_used_in_setlists,
  MIN(sl.service_date) as first_used,
  MAX(sl.service_date) as last_used
FROM medleys m
LEFT JOIN songs_medleys sm ON m.id = sm.medley_id
LEFT JOIN setlist_items si ON m.id = si.medley_id
LEFT JOIN setlists sl ON si.setlist_id = sl.id
GROUP BY m.id, m.name, m.description, m.song_key;

-- Inserir algumas medleys de exemplo (opcional)
-- INSERT INTO medleys (name, description, song_key) VALUES 
-- ('Medley de Adoração', 'Medley com músicas de adoração para início do culto', 'C'),
-- ('Medley de Celebração', 'Medley com músicas animadas para momentos de celebração', 'G');

-- Comentário: Execute este script no Supabase SQL Editor ou via:
-- psql -h your-db-host -U postgres -d your-db-name -f scripts/add-medleys-tables.sql