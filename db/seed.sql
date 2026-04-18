-- Seed de dados iniciais para o Sistema de Louvor IPIG
-- Executar após o schema principal

-- Inserir usuário administrador inicial
-- Nota: O usuário será criado via Supabase Auth, este é apenas o perfil
INSERT INTO profiles (id, email, full_name, user_role) 
VALUES (
  '00000000-0000-0000-0000-000000000000',
  'admin@ipig.org',
  'Administrador do Sistema',
  'admin'
) ON CONFLICT (email) DO NOTHING;

-- Inserir algumas músicas de exemplo da pasta (1-10)
INSERT INTO songs (number, title, song_type, song_key, author, tags) VALUES
(1, 'Santo, Santo', 'folder', 'C', 'Anônimo', ARRAY['adoração', 'início']),
(2, 'Grande é o Senhor', 'folder', 'G', 'Anônimo', ARRAY['adoração', 'exaltação']),
(3, 'Aleluia', 'folder', 'A', 'Anônimo', ARRAY['aleluia', 'festa']),
(4, 'Te Adoramos', 'folder', 'F', 'Anônimo', ARRAY['adoração', 'intimidade']),
(5, 'Poderoso Deus', 'folder', 'G', 'Anônimo', ARRAY['poder', 'exaltação']),
(6, 'Jesus, Meu Salvador', 'folder', 'D', 'Anônimo', ARRAY['salvação', 'gratidão']),
(7, 'Espírito Santo', 'folder', 'E', 'Anônimo', ARRAY['espírito santo', 'consolador']),
(8, 'Maravilhosa Graça', 'folder', 'C', 'Anônimo', ARRAY['graça', 'redenção']),
(9, 'Rei dos Reis', 'folder', 'G', 'Anônimo', ARRAY['realeza', 'exaltação']),
(10, 'Amor que Excede', 'folder', 'A', 'Anônimo', ARRAY['amor', 'devoção'])
ON CONFLICT (number, song_type) DO NOTHING;

-- Inserir alguns hinos do hinário (1-10)
INSERT INTO songs (number, title, song_type, song_key, author, tags) VALUES
(1, 'Oh! Quão Bom é o Senhor', 'hymnal', 'D', 'Hinário Novo Cântico', ARRAY['bondade', 'louvor']),
(2, 'Jesus, Meu Amado Salvador', 'hymnal', 'E', 'Hinário Novo Cântico', ARRAY['salvação', 'amor']),
(3, 'Vinde a Mim', 'hymnal', 'C', 'Hinário Novo Cântico', ARRAY['chamado', 'descanso']),
(4, 'Castelo Forte', 'hymnal', 'G', 'Hinário Novo Cântico', ARRAY['proteção', 'fortaleza']),
(5, 'Grata Nova', 'hymnal', 'F', 'Hinário Novo Cântico', ARRAY['evangelho', 'alegria']),
(6, 'Quero Estar Contigo', 'hymnal', 'D', 'Hinário Novo Cântico', ARRAY['comunhão', 'intimidade']),
(7, 'Cristo Vive', 'hymnal', 'A', 'Hinário Novo Cântico', ARRAY['ressurreição', 'vitória']),
(8, 'Grandioso És Tu', 'hymnal', 'G', 'Hinário Novo Cântico', ARRAY['grandeza', 'criação']),
(9, 'Sublime Graça', 'hymnal', 'C', 'Hinário Novo Cântico', ARRAY['graça', 'perdão']),
(10, 'Aviva-nos', 'hymnal', 'E', 'Hinário Novo Cântico', ARRAY['avivamento', 'renovação'])
ON CONFLICT (number, song_type) DO NOTHING;

-- Inserir cultos de exemplo para o mês atual
INSERT INTO setlists (service_date, period, observations, created_by) VALUES
(CURRENT_DATE - INTERVAL '7 days', 'morning', 'Culto de domingo pela manhã', '00000000-0000-0000-0000-000000000000'),
(CURRENT_DATE - INTERVAL '7 days', 'evening', 'Culto de domingo à noite', '00000000-0000-0000-0000-000000000000'),
(CURRENT_DATE - INTERVAL '14 days', 'morning', 'Culto especial - Ceia', '00000000-0000-0000-0000-000000000000'),
(CURRENT_DATE - INTERVAL '14 days', 'evening', 'Culto de jovens', '00000000-0000-0000-0000-000000000000')
ON CONFLICT DO NOTHING;

-- Inserir músicas para os cultos
-- Culto 1 (manhã, 7 dias atrás)
WITH setlist1 AS (SELECT id FROM setlists WHERE service_date = CURRENT_DATE - INTERVAL '7 days' AND period = 'morning' LIMIT 1)
INSERT INTO setlist_items (setlist_id, song_id, position, item_type)
SELECT 
  (SELECT id FROM setlist1),
  s.id,
  row_number() OVER (),
  'normal'
FROM songs s 
WHERE s.number IN (1, 3, 5, 7, 9) AND s.song_type = 'folder'
LIMIT 5;

-- Culto 2 (noite, 7 dias atrás)
WITH setlist2 AS (SELECT id FROM setlists WHERE service_date = CURRENT_DATE - INTERVAL '7 days' AND period = 'evening' LIMIT 1)
INSERT INTO setlist_items (setlist_id, song_id, position, item_type)
SELECT 
  (SELECT id FROM setlist2),
  s.id,
  row_number() OVER (),
  'normal'
FROM songs s 
WHERE s.number IN (2, 4, 6, 8) AND s.song_type = 'folder'
LIMIT 4;

-- Culto 3 (manhã, 14 dias atrás) com medley
WITH setlist3 AS (SELECT id FROM setlists WHERE service_date = CURRENT_DATE - INTERVAL '14 days' AND period = 'morning' LIMIT 1),
medley_item AS (
  INSERT INTO setlist_items (setlist_id, song_id, position, item_type)
  SELECT 
    (SELECT id FROM setlist3),
    (SELECT id FROM songs WHERE number = 1 AND song_type = 'folder' LIMIT 1),
    3,
    'medley'
  RETURNING id
)
INSERT INTO setlist_item_songs (setlist_item_id, song_id, position)
SELECT 
  (SELECT id FROM medley_item),
  s.id,
  row_number() OVER ()
FROM songs s 
WHERE s.number IN (1, 2, 3) AND s.song_type = 'folder'
LIMIT 3;

-- Inserir arquivos de cifra de exemplo
INSERT INTO chord_files (song_id, file_url, file_name, version, is_primary, created_by) VALUES
((SELECT id FROM songs WHERE number = 1 AND song_type = 'folder' LIMIT 1), 
 'https://example.com/cifras/santo-santo-v1.pdf', 'Santo Santo - Cifra v1.pdf', 1, true, '00000000-0000-0000-0000-000000000000'),
((SELECT id FROM songs WHERE number = 2 AND song_type = 'folder' LIMIT 1), 
 'https://example.com/cifras/grande-e-o-senhor-v1.pdf', 'Grande é o Senhor - Cifra v1.pdf', 1, true, '00000000-0000-0000-0000-000000000000'),
((SELECT id FROM songs WHERE number = 1 AND song_type = 'hymnal' LIMIT 1), 
 'https://example.com/cifras/oh-quao-bom-v1.pdf', 'Oh! Quão Bom é o Senhor - Cifra v1.pdf', 1, true, '00000000-0000-0000-0000-000000000000')
ON CONFLICT DO NOTHING;

-- Atualizar estatísticas
ANALYZE;

-- Mensagem de conclusão
DO $$ 
BEGIN
  RAISE NOTICE '✅ Seed de dados executado com sucesso!';
  RAISE NOTICE '📊 Estatísticas:';
  RAISE NOTICE '   - % perfis criados', (SELECT COUNT(*) FROM profiles);
  RAISE NOTICE '   - % músicas cadastradas', (SELECT COUNT(*) FROM songs);
  RAISE NOTICE '   - % cultos registrados', (SELECT COUNT(*) FROM setlists);
  RAISE NOTICE '   - % arquivos de cifra', (SELECT COUNT(*) FROM chord_files);
END $$;
