-- Script para ajustar políticas RLS das tabelas medleys e songs_medleys
-- Execute este script no SQL Editor do Supabase

-- 1. Remover políticas existentes
DROP POLICY IF EXISTS "Anyone can view medleys" ON medleys;
DROP POLICY IF EXISTS "Only admins and users can insert medleys" ON medleys;
DROP POLICY IF EXISTS "Only admins and creators can update medleys" ON medleys;
DROP POLICY IF EXISTS "Only admins can delete medleys" ON medleys;

DROP POLICY IF EXISTS "Anyone can view songs_medleys" ON songs_medleys;
DROP POLICY IF EXISTS "Only admins and users can manage songs_medleys" ON songs_medleys;

-- 2. Criar novas políticas mais permissivas (para teste)
-- Políticas para medleys
CREATE POLICY "Anyone can view medleys" ON medleys
  FOR SELECT USING (true);

CREATE POLICY "Anyone can insert medleys" ON medleys
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can update medleys" ON medleys
  FOR UPDATE USING (true);

CREATE POLICY "Anyone can delete medleys" ON medleys
  FOR DELETE USING (true);

-- Políticas para songs_medleys
CREATE POLICY "Anyone can view songs_medleys" ON songs_medleys
  FOR SELECT USING (true);

CREATE POLICY "Anyone can manage songs_medleys" ON songs_medleys
  FOR ALL USING (true);

-- 3. Comentário: Estas políticas são apenas para teste.
--    Em produção, ajuste conforme necessário para segurança.