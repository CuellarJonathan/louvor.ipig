#!/usr/bin/env node

const { createClient } = require('@supabase/supabase-js')

// Carregar variáveis de ambiente
require('dotenv').config({ path: '.env.local' })

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error('❌ Erro: Variáveis de ambiente não configuradas.')
  console.error('Certifique-se de que NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_KEY estão definidas no arquivo .env.local')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

async function insertTestData() {
  console.log('Inserindo dados de teste...')

  try {
    // Verificar se já existem dados
    const { count: songsCount } = await supabase
      .from('songs')
      .select('*', { count: 'exact', head: true })

    if (songsCount && songsCount > 0) {
      console.log(`Já existem ${songsCount} músicas no banco.`)
      return
    }

    // Inserir usuário administrador
    console.log('Inserindo usuário administrador...')
    const { error: profileError } = await supabase
      .from('profiles')
      .upsert({
        id: '00000000-0000-0000-0000-000000000000',
        email: 'admin@ipig.org',
        full_name: 'Administrador do Sistema',
        user_role: 'admin',
      })

    if (profileError) {
      console.log('Erro ao inserir perfil:', profileError.message)
    } else {
      console.log('✅ Perfil administrador inserido')
    }

    // Inserir músicas de exemplo
    console.log('Inserindo músicas de exemplo...')
    const songs = [
      { number: 1, title: 'Santo, Santo', song_type: 'folder', song_key: 'C', author: 'Anônimo', tags: ['adoração', 'início'] },
      { number: 2, title: 'Grande é o Senhor', song_type: 'folder', song_key: 'G', author: 'Anônimo', tags: ['adoração', 'exaltação'] },
      { number: 3, title: 'Aleluia', song_type: 'folder', song_key: 'A', author: 'Anônimo', tags: ['aleluia', 'festa'] },
      { number: 4, title: 'Te Adoramos', song_type: 'folder', song_key: 'F', author: 'Anônimo', tags: ['adoração', 'intimidade'] },
      { number: 5, title: 'Poderoso Deus', song_type: 'folder', song_key: 'G', author: 'Anônimo', tags: ['poder', 'exaltação'] },
      { number: 1, title: 'Oh! Quão Bom é o Senhor', song_type: 'hymnal', song_key: 'D', author: 'Hinário Novo Cântico', tags: ['bondade', 'louvor'] },
      { number: 2, title: 'Jesus, Meu Amado Salvador', song_type: 'hymnal', song_key: 'E', author: 'Hinário Novo Cântico', tags: ['salvação', 'amor'] },
      { number: 3, title: 'Vinde a Mim', song_type: 'hymnal', song_key: 'C', author: 'Hinário Novo Cântico', tags: ['chamado', 'descanso'] },
    ]

    const { error: songsError } = await supabase
      .from('songs')
      .upsert(songs)

    if (songsError) {
      console.log('Erro ao inserir músicas:', songsError.message)
    } else {
      console.log(`✅ ${songs.length} músicas inseridas`)
    }

    // Verificar dados inseridos
    const { data: insertedSongs, error: fetchError } = await supabase
      .from('songs')
      .select('id, number, title, song_type')
      .order('song_type')
      .order('number')

    if (fetchError) {
      console.log('Erro ao buscar músicas:', fetchError.message)
    } else {
      console.log(`\n📋 Músicas no banco: ${insertedSongs.length}`)
      insertedSongs.forEach(song => {
        console.log(`  - ${song.number}: ${song.title} (${song.song_type})`)
      })
    }

    console.log('\n🎉 Dados de teste inseridos com sucesso!')

  } catch (error) {
    console.error('Erro inesperado:', error.message)
  }
}

if (require.main === module) {
  insertTestData()
}
