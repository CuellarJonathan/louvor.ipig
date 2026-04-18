-- Schema do Sistema de Louvor IPIG
-- PostgreSQL + Supabase

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Table: profiles (usuários do sistema)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  user_role TEXT NOT NULL DEFAULT 'user' CHECK (user_role IN ('admin', 'user', 'viewer')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: songs (músicas e hinos)
CREATE TABLE IF NOT EXISTS songs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  number INTEGER NOT NULL,
  title TEXT NOT NULL,
  lyrics TEXT,
  song_key TEXT,
  author TEXT,
  song_type TEXT NOT NULL DEFAULT 'folder' CHECK (song_type IN ('folder', 'hymnal', 'other')),
  tags TEXT[] DEFAULT '{}',
  observations TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(number, song_type)
);

-- Table: setlists (cultos/domingos)
CREATE TABLE IF NOT EXISTS setlists (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  service_date DATE NOT NULL,
  period TEXT NOT NULL DEFAULT 'morning' CHECK (period IN ('morning', 'evening', 'other')),
  observations TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID REFERENCES profiles(id) ON DELETE SET NULL
);

-- Table: setlist_items (músicas em cada culto)
CREATE TABLE IF NOT EXISTS setlist_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  setlist_id UUID NOT NULL REFERENCES setlists(id) ON DELETE CASCADE,
  song_id UUID NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
  position INTEGER NOT NULL DEFAULT 0,
  item_type TEXT NOT NULL DEFAULT 'normal' CHECK (item_type IN ('normal', 'medley')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: setlist_item_songs (músicas dentro de um medley)
CREATE TABLE IF NOT EXISTS setlist_item_songs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  setlist_item_id UUID NOT NULL REFERENCES setlist_items(id) ON DELETE CASCADE,
  song_id UUID NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: chord_files (arquivos de cifra)
CREATE TABLE IF NOT EXISTS chord_files (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  song_id UUID NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
  file_url TEXT NOT NULL,
  file_name TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID REFERENCES profiles(id) ON DELETE SET NULL
);

-- Table: medleys (coleções reutilizáveis de músicas)
CREATE TABLE IF NOT EXISTS medleys (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  song_key TEXT, -- Tom principal da medley (opcional)
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID REFERENCES profiles(id) ON DELETE SET NULL
);

-- Table: songs_medleys (vínculo entre medleys e músicas)
CREATE TABLE IF NOT EXISTS songs_medleys (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  medley_id UUID NOT NULL REFERENCES medleys(id) ON DELETE CASCADE,
  song_id UUID NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
  position INTEGER NOT NULL DEFAULT 0, -- Ordem das músicas na medley
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(medley_id, song_id, position)
);

-- Adicionar coluna medley_id na tabela setlist_items para referenciar medleys reutilizáveis
ALTER TABLE setlist_items 
ADD COLUMN IF NOT EXISTS medley_id UUID REFERENCES medleys(id) ON DELETE SET NULL;

-- Indexes para performance
CREATE INDEX IF NOT EXISTS idx_songs_number ON songs(number);
CREATE INDEX IF NOT EXISTS idx_songs_type ON songs(song_type);
CREATE INDEX IF NOT EXISTS idx_songs_tags ON songs USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_setlists_date ON setlists(service_date);
CREATE INDEX IF NOT EXISTS idx_setlist_items_setlist_id ON setlist_items(setlist_id);
CREATE INDEX IF NOT EXISTS idx_setlist_items_song_id ON setlist_items(song_id);
CREATE INDEX IF NOT EXISTS idx_chord_files_song_id ON chord_files(song_id);
CREATE INDEX IF NOT EXISTS idx_medleys_name ON medleys(name);
CREATE INDEX IF NOT EXISTS idx_medleys_created_by ON medleys(created_by);
CREATE INDEX IF NOT EXISTS idx_songs_medleys_medley_id ON songs_medleys(medley_id);
CREATE INDEX IF NOT EXISTS idx_songs_medleys_song_id ON songs_medleys(song_id);
CREATE INDEX IF NOT EXISTS idx_setlist_items_medley_id ON setlist_items(medley_id);

-- RLS (Row Level Security) Policies

-- Enable RLS em todas as tabelas
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE setlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE setlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE setlist_item_songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE chord_files ENABLE ROW LEVEL SECURITY;

-- Policies para profiles
CREATE POLICY "Users can view their own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Policies para songs (todos podem ver, apenas admins podem modificar)
CREATE POLICY "Anyone can view songs" ON songs
  FOR SELECT USING (true);

CREATE POLICY "Only admins can insert songs" ON songs
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND user_role = 'admin')
  );

CREATE POLICY "Only admins can update songs" ON songs
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND user_role = 'admin')
  );

CREATE POLICY "Only admins can delete songs" ON songs
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND user_role = 'admin')
  );

-- Policies para setlists
CREATE POLICY "Users can view all setlists" ON setlists
  FOR SELECT USING (true);

CREATE POLICY "Only admins and users can insert setlists" ON setlists
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND user_role IN ('admin', 'user')
    )
  );

CREATE POLICY "Only admins and creators can update setlists" ON setlists
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND user_role = 'admin'
    ) OR created_by = auth.uid()
  );

CREATE POLICY "Only admins can delete setlists" ON setlists
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND user_role = 'admin')
  );

-- Policies para chord_files
CREATE POLICY "Anyone can view chord files" ON chord_files
  FOR SELECT USING (true);

CREATE POLICY "Only admins and users can upload chord files" ON chord_files
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND user_role IN ('admin', 'user')
    )
  );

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

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_songs_updated_at BEFORE UPDATE ON songs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_setlists_updated_at BEFORE UPDATE ON setlists
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_medleys_updated_at BEFORE UPDATE ON medleys
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- View para estatísticas de uso de músicas
CREATE OR REPLACE VIEW song_usage_stats AS
SELECT 
  s.id,
  s.number,
  s.title,
  s.song_type,
  COUNT(DISTINCT sl.id) as times_used,
  MIN(sl.service_date) as first_used,
  MAX(sl.service_date) as last_used
FROM songs s
LEFT JOIN setlist_items si ON s.id = si.song_id
LEFT JOIN setlists sl ON si.setlist_id = sl.id
GROUP BY s.id, s.number, s.title, s.song_type;

-- View para estatísticas mensais
CREATE OR REPLACE VIEW monthly_stats AS
SELECT 
  DATE_TRUNC('month', sl.service_date) as month,
  COUNT(DISTINCT sl.id) as total_services,
  COUNT(DISTINCT si.id) as total_songs,
  COUNT(DISTINCT CASE WHEN s.song_type = 'folder' THEN s.id END) as folder_songs,
  COUNT(DISTINCT CASE WHEN s.song_type = 'hymnal' THEN s.id END) as hymnal_songs
FROM setlists sl
LEFT JOIN setlist_items si ON sl.id = si.setlist_id
LEFT JOIN songs s ON si.song_id = s.id
GROUP BY DATE_TRUNC('month', sl.service_date);

-- Insert initial admin user (password: admin123)
INSERT INTO profiles (id, email, full_name, user_role) 
VALUES (
  '00000000-0000-0000-0000-000000000000',
  'admin@ipig.org',
  'Administrador do Sistema',
  'admin'
) ON CONFLICT (email) DO NOTHING;
