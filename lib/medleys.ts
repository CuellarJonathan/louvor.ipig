import { supabase } from './supabase'
import { Database } from './supabase'

export type Medley = Database['public']['Tables']['medleys']['Row'] & {
  songs_count?: number
}

export type SimplifiedMedley = {
  id: string
  name: string
}

export type MedleyInsert = Database['public']['Tables']['medleys']['Insert']
export type MedleyUpdate = Database['public']['Tables']['medleys']['Update']

export type SongMedley = Database['public']['Tables']['songs_medleys']['Row']
export type SongMedleyInsert = Database['public']['Tables']['songs_medleys']['Insert']
export type SongMedleyUpdate = Database['public']['Tables']['songs_medleys']['Update']

export async function getMedleys({
  page = 1,
  pageSize = 10,
  search = '',
}: {
  page?: number
  pageSize?: number
  search?: string
}) {
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  let query = supabase
    .from('medleys')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to)

  if (search) {
    query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%,song_key.ilike.%${search}%`)
  }

  const { data, error, count } = await query

  if (error) {
    console.error('Error fetching medleys:', error)
    throw error
  }

  // Buscar contagem de músicas para cada medley
  const medleysWithCounts = await Promise.all(
    (data || []).map(async (medley) => {
      try {
        const { count: songs_count, error } = await supabase
          .from('songs_medleys')
          .select('*', { count: 'exact', head: true })
          .eq('medley_id', medley.id)
        
        if (error) {
          console.error(`Error counting songs for medley ${medley.id}:`, error)
          return {
            ...medley,
            songs_count: 0
          }
        }
        
        console.log(`Medley ${medley.id} (${medley.name}): ${songs_count} songs`)
        return {
          ...medley,
          songs_count: songs_count || 0
        }
      } catch (err) {
        console.error(`Error counting songs for medley ${medley.id}:`, err)
        return {
          ...medley,
          songs_count: 0
        }
      }
    })
  )

  return {
    medleys: medleysWithCounts,
    total: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  }
}

export async function getMedleyById(id: string) {
  const { data, error } = await supabase
    .from('medleys')
    .select(`
      *,
      songs_medleys(
        id,
        position,
        song:songs(*)
      )
    `)
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching medley:', error)
    throw error
  }

  return data
}

export async function createMedley(medley: MedleyInsert) {
  console.log('Creating medley with data:', medley)
  const { data, error } = await supabase
    .from('medleys')
    .insert([medley])
    .select()
    .single()

  if (error) {
    console.error('Error creating medley:', error)
    console.error('Error details:', JSON.stringify(error, null, 2))
    throw error
  }

  console.log('Medley created successfully:', data)
  return data
}

export async function updateMedley(id: string, updates: MedleyUpdate) {
  const { data, error } = await supabase
    .from('medleys')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating medley:', error)
    throw error
  }

  return data
}

export async function deleteMedley(id: string) {
  const { error } = await supabase
    .from('medleys')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting medley:', error)
    throw error
  }

  return true
}

export async function getMedleySongs(medleyId: string) {
  const { data, error } = await supabase
    .from('songs_medleys')
    .select(`
      *,
      song:songs(*)
    `)
    .eq('medley_id', medleyId)
    .order('position', { ascending: true })

  if (error) {
    console.error('Error fetching medley songs:', error)
    throw error
  }

  return data || []
}

export async function addSongToMedley(medleyId: string, songId: string, position?: number) {
  const { data, error } = await supabase
    .from('songs_medleys')
    .insert([{
      medley_id: medleyId,
      song_id: songId,
      position: position || 0
    }])
    .select()
    .single()

  if (error) {
    console.error('Error adding song to medley:', error)
    throw error
  }

  return data
}

export async function removeSongFromMedley(medleyId: string, songId: string) {
  const { error } = await supabase
    .from('songs_medleys')
    .delete()
    .eq('medley_id', medleyId)
    .eq('song_id', songId)

  if (error) {
    console.error('Error removing song from medley:', error)
    throw error
  }

  return true
}

export async function updateMedleySongPosition(medleyId: string, songId: string, position: number) {
  const { data, error } = await supabase
    .from('songs_medleys')
    .update({ position })
    .eq('medley_id', medleyId)
    .eq('song_id', songId)
    .select()
    .single()

  if (error) {
    console.error('Error updating medley song position:', error)
    throw error
  }

  return data
}

export async function getMedleyStats() {
  const { data, error } = await supabase
    .from('medleys')
    .select('id')

  if (error) {
    console.error('Error fetching medley stats:', error)
    throw error
  }

  const total = data?.length || 0

  return {
    total,
  }
}

// Funções para gerenciar relação entre músicas e medleys

export async function getAllMedleysSimplified() {
  const { data, error } = await supabase
    .from('medleys')
    .select('id, name')
    .order('name', { ascending: true })

  if (error) {
    console.error('Error fetching simplified medleys:', error)
    throw error
  }

  return data || []
}

export async function getSongMedleys(songId: string) {
  const { data, error } = await supabase
    .from('songs_medleys')
    .select('medley_id')
    .eq('song_id', songId)

  if (error) {
    console.error('Error fetching song medleys:', error)
    throw error
  }

  return data.map(item => item.medley_id) || []
}

export async function updateSongMedleys(songId: string, medleyIds: string[]) {
  // Primeiro, remover todos os vínculos existentes
  const { error: deleteError } = await supabase
    .from('songs_medleys')
    .delete()
    .eq('song_id', songId)

  if (deleteError) {
    console.error('Error removing song medleys:', deleteError)
    throw deleteError
  }

  // Se não houver medleys selecionadas, retornar
  if (medleyIds.length === 0) {
    return []
  }

  // Adicionar os novos vínculos
  const newLinks = medleyIds.map((medleyId, index) => ({
    song_id: songId,
    medley_id: medleyId,
    position: index
  }))

  const { data, error } = await supabase
    .from('songs_medleys')
    .insert(newLinks)
    .select()

  if (error) {
    console.error('Error adding song medleys:', error)
    throw error
  }

  return data || []
}
