import { supabase } from './supabase'
import { Database } from './supabase'

export type Song = Database['public']['Tables']['songs']['Row']
export type SongInsert = Database['public']['Tables']['songs']['Insert']
export type SongUpdate = Database['public']['Tables']['songs']['Update']

export type SimplifiedSong = {
  id: string
  number: number
  title: string
  song_key: string | null
}

export async function getSongs({
  page = 1,
  pageSize = 10,
  search = '',
  songType = '',
}: {
  page?: number
  pageSize?: number
  search?: string
  songType?: string
}) {
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  let query = supabase
    .from('songs')
    .select('*', { count: 'exact' })
    .order('song_type', { ascending: true })
    .order('number', { ascending: true })
    .range(from, to)

  if (search) {
    // Busca por título ou letra (ignora número por enquanto para simplificar)
    query = query.or(`title.ilike.%${search}%,lyrics.ilike.%${search}%`)
  }

  if (songType) {
    query = query.eq('song_type', songType)
  }

  const { data, error, count } = await query

  if (error) {
    console.error('Error fetching songs:', error)
    throw error
  }

  return {
    songs: data || [],
    total: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  }
}

export async function getSongById(id: string) {
  const { data, error } = await supabase
    .from('songs')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching song:', error)
    throw error
  }

  return data
}

export async function createSong(song: SongInsert) {
  const { data, error } = await supabase
    .from('songs')
    .insert([song])
    .select()
    .single()

  if (error) {
    console.error('Error creating song:', error)
    throw error
  }

  return data
}

export async function updateSong(id: string, updates: SongUpdate) {
  const { data, error } = await supabase
    .from('songs')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating song:', error)
    throw error
  }

  return data
}

export async function deleteSong(id: string) {
  const { error } = await supabase
    .from('songs')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting song:', error)
    throw error
  }

  return true
}

export async function getSongStats() {
  const { data, error } = await supabase
    .from('songs')
    .select('song_type')

  if (error) {
    console.error('Error fetching song stats:', error)
    throw error
  }

  const folderCount = data?.filter(song => song.song_type === 'folder').length || 0
  const hymnalCount = data?.filter(song => song.song_type === 'hymnal').length || 0
  const otherCount = data?.filter(song => song.song_type === 'other').length || 0

  return {
    total: data?.length || 0,
    folderCount,
    hymnalCount,
    otherCount,
  }
}

export async function getAllSongsSimplified() {
  const { data, error } = await supabase
    .from('songs')
    .select('id, number, title, song_key')
    .order('number', { ascending: true })

  if (error) {
    console.error('Error fetching simplified songs:', error)
    throw error
  }

  return data || []
}
