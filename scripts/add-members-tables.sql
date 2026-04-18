-- Adicionar tabelas para integrantes do ministério de louvor

-- Table: members (integrantes do ministério)
CREATE TABLE IF NOT EXISTS members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT UNIQUE,
  phone TEXT,
  instrument TEXT NOT NULL DEFAULT 'vocal' CHECK (instrument IN (
    'vocal', 
    'guitar', 
    'bass', 
    'drums', 
    'keyboard', 
    'violin', 
    'cello', 
    'saxophone',
    'trumpet',
    'other'
  )),
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('leader', 'vocalist', 'musician', 'technician', 'other')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  observations TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: setlist_members (integrantes escalados para cada culto)
CREATE TABLE IF NOT EXISTS setlist_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  setlist_id UUID NOT NULL REFERENCES setlists(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'participant' CHECK (role IN ('leader', 'vocalist', 'musician', 'technician', 'backup')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(setlist_id, member_id)
);

-- Indexes para performance
CREATE INDEX IF NOT EXISTS idx_members_instrument ON members(instrument);
CREATE INDEX IF NOT EXISTS idx_members_role ON members(role);
CREATE INDEX IF NOT EXISTS idx_members_active ON members(is_active);
CREATE INDEX IF NOT EXISTS idx_setlist_members_setlist_id ON setlist_members(setlist_id);
CREATE INDEX IF NOT EXISTS idx_setlist_members_member_id ON setlist_members(member_id);

-- Enable RLS
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE setlist_members ENABLE ROW LEVEL SECURITY;

-- Policies para members (todos podem ver, apenas admins podem modificar)
CREATE POLICY "Anyone can view members" ON members
  FOR SELECT USING (true);

CREATE POLICY "Only admins can manage members" ON members
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND user_role = 'admin')
  );

-- Policies para setlist_members
CREATE POLICY "Anyone can view setlist members" ON setlist_members
  FOR SELECT USING (true);

CREATE POLICY "Only admins and users can manage setlist members" ON setlist_members
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND user_role IN ('admin', 'user')
    )
  );

-- Trigger para updated_at em members
CREATE TRIGGER update_members_updated_at BEFORE UPDATE ON members
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- View para estatísticas de participação dos integrantes
CREATE OR REPLACE VIEW member_participation_stats AS
SELECT 
  m.id,
  m.name,
  m.instrument,
  m.role,
  COUNT(DISTINCT sm.setlist_id) as times_participated,
  MIN(sl.service_date) as first_participation,
  MAX(sl.service_date) as last_participation
FROM members m
LEFT JOIN setlist_members sm ON m.id = sm.member_id
LEFT JOIN setlists sl ON sm.setlist_id = sl.id
WHERE m.is_active = TRUE
GROUP BY m.id, m.name, m.instrument, m.role;

-- Insert sample members (opcional - para testes)
INSERT INTO members (id, name, email, instrument, role) VALUES
  ('11111111-1111-1111-1111-111111111111', 'João Silva', 'joao@ipig.org', 'guitar', 'leader'),
  ('22222222-2222-2222-2222-222222222222', 'Maria Santos', 'maria@ipig.org', 'vocal', 'vocalist'),
  ('33333333-3333-3333-3333-333333333333', 'Pedro Oliveira', 'pedro@ipig.org', 'drums', 'musician'),
  ('44444444-4444-4444-4444-444444444444', 'Ana Costa', 'ana@ipig.org', 'keyboard', 'musician'),
  ('55555555-5555-5555-5555-555555555555', 'Carlos Souza', 'carlos@ipig.org', 'bass', 'musician')
ON CONFLICT (email) DO NOTHING;
