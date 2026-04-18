-- Script para corrigir políticas RLS da tabela setlist_members
-- Execute no SQL Editor do Supabase

-- 1. Primeiro, desabilitar RLS temporariamente para testes
ALTER TABLE setlist_members DISABLE ROW LEVEL SECURITY;

-- 2. Remover políticas existentes
DROP POLICY IF EXISTS "Anyone can view setlist members" ON setlist_members;
DROP POLICY IF EXISTS "Only admins and users can manage setlist members" ON setlist_members;

-- 3. Habilitar RLS novamente
ALTER TABLE setlist_members ENABLE ROW LEVEL SECURITY;

-- 4. Criar políticas mais permissivas para desenvolvimento
-- Política para SELECT (todos podem ver)
CREATE POLICY "Enable read access for all users" ON setlist_members
  FOR SELECT USING (true);

-- Política para INSERT (todos podem inserir)
CREATE POLICY "Enable insert access for all users" ON setlist_members
  FOR INSERT WITH CHECK (true);

-- Política para UPDATE (todos podem atualizar)
CREATE POLICY "Enable update access for all users" ON setlist_members
  FOR UPDATE USING (true);

-- Política para DELETE (todos podem deletar)
CREATE POLICY "Enable delete access for all users" ON setlist_members
  FOR DELETE USING (true);

-- 5. Fazer o mesmo para a tabela members (se necessário)
ALTER TABLE members DISABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can view members" ON members;
DROP POLICY IF EXISTS "Only admins can manage members" ON members;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read access for all users on members" ON members
  FOR SELECT USING (true);

CREATE POLICY "Enable insert access for all users on members" ON members
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable update access for all users on members" ON members
  FOR UPDATE USING (true);

CREATE POLICY "Enable delete access for all users on members" ON members
  FOR DELETE USING (true);

-- 6. Verificar se as tabelas existem
SELECT 
  schemaname, 
  tablename, 
  rowsecurity 
FROM pg_tables 
WHERE tablename IN ('setlist_members', 'members')
  AND schemaname = 'public';
