import { supabase } from './supabase'
import { Database } from './supabase'

export type Setlist = Database['public']['Tables']['setlists']['Row']
export type SetlistInsert = Database['public']['Tables']['setlists']['Insert']
export type SetlistUpdate = Database['public']['Tables']['setlists']['Update']

export type SetlistItem = Database['public']['Tables']['setlist_items']['Row']
export type SetlistItemInsert = Database['public']['Tables']['setlist_items']['Insert']
export type SetlistItemUpdate = Database['public']['Tables']['setlist_items']['Update']

export async function getSetlists({
  page = 1,
  pageSize = 10,
  startDate,
  endDate,
  period,
}: {
  page?: number
  pageSize?: number
  startDate?: string
  endDate?: string
  period?: string
}) {
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  let query = supabase
    .from('setlists')
    .select('*')
    .order('service_date', { ascending: false })
    .range(from, to)

  if (startDate) {
    query = query.gte('service_date', startDate)
  }

  if (endDate) {
    query = query.lte('service_date', endDate)
  }

  if (period) {
    query = query.eq('period', period)
  }

  const { data, error, count } = await query

  if (error) {
    console.error('Error fetching setlists:', error)
    throw error
  }

  // Buscar contagem de músicas e integrantes para cada escala
  const setlistsWithCounts = await Promise.all(
    (data || []).map(async (setlist) => {
      const { count: songCount } = await supabase
        .from('setlist_items')
        .select('*', { count: 'exact', head: true })
        .eq('setlist_id', setlist.id)
      
      const { count: memberCount } = await supabase
        .from('setlist_members')
        .select('*', { count: 'exact', head: true })
        .eq('setlist_id', setlist.id)
      
      return {
        ...setlist,
        song_count: songCount || 0,
        member_count: memberCount || 0
      }
    })
  )

  return {
    setlists: setlistsWithCounts,
    total: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  }
}

export async function getSetlistById(id: string) {
  const { data, error } = await supabase
    .from('setlists')
    .select(`
      *,
      setlist_items(
        *,
        songs(*),
        medleys(*)
      )
    `)
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching setlist:', error)
    throw error
  }

  // Buscar contagem de músicas para cada medley
  if (data.setlist_items) {
    const itemsWithCounts = await Promise.all(
      data.setlist_items.map(async (item: any) => {
        if (item.item_type === 'medley' && item.medleys) {
          try {
            const { count: songs_count } = await supabase
              .from('songs_medleys')
              .select('*', { count: 'exact', head: true })
              .eq('medley_id', item.medleys.id)
            
            return {
              ...item,
              medleys: {
                ...item.medleys,
                songs_count: songs_count || 0
              }
            }
          } catch (err) {
            console.error(`Error counting songs for medley ${item.medleys.id}:`, err)
            return {
              ...item,
              medleys: {
                ...item.medleys,
                songs_count: 0
              }
            }
          }
        }
        return item
      })
    )
    
    return {
      ...data,
      setlist_items: itemsWithCounts
    }
  }

  return data
}

export async function createSetlist(setlist: SetlistInsert) {
  const { data, error } = await supabase
    .from('setlists')
    .insert([setlist])
    .select()
    .single()

  if (error) {
    console.error('Error creating setlist:', error)
    throw error
  }

  return data
}

export async function updateSetlist(id: string, updates: SetlistUpdate) {
  const { data, error } = await supabase
    .from('setlists')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating setlist:', error)
    throw error
  }

  return data
}

export async function deleteSetlist(id: string) {
  const { error } = await supabase
    .from('setlists')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting setlist:', error)
    throw error
  }

  return true
}

export async function getSetlistStats() {
  const { data, error } = await supabase
    .from('setlists')
    .select('period, service_date')

  if (error) {
    console.error('Error fetching setlist stats:', error)
    throw error
  }

  const morningCount = data?.filter(setlist => setlist.period === 'morning').length || 0
  const eveningCount = data?.filter(setlist => setlist.period === 'evening').length || 0
  const otherCount = data?.filter(setlist => setlist.period === 'other').length || 0

  // Contar por mês
  const monthlyStats: Record<string, number> = {}
  data?.forEach(setlist => {
    const date = new Date(setlist.service_date)
    const monthYear = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    monthlyStats[monthYear] = (monthlyStats[monthYear] || 0) + 1
  })

  return {
    total: data?.length || 0,
    morningCount,
    eveningCount,
    otherCount,
    monthlyStats,
  }
}

// Funções para itens da escala
export async function addSongToSetlist(setlistId: string, songId: string, position: number) {
  const { data, error } = await supabase
    .from('setlist_items')
    .insert([{ 
      setlist_id: setlistId, 
      song_id: songId, 
      position,
      item_type: 'normal'
    }])
    .select()
    .single()

  if (error) {
    console.error('Error adding song to setlist:', error)
    throw error
  }

  return data
}

export async function addMedleyToSetlist(setlistId: string, medleyId: string, position: number) {
  const { data, error } = await supabase
    .from('setlist_items')
    .insert([{ 
      setlist_id: setlistId, 
      medley_id: medleyId, 
      position,
      item_type: 'medley'
    }])
    .select()
    .single()

  if (error) {
    console.error('Error adding medley to setlist:', error)
    throw error
  }

  return data
}

export async function removeSongFromSetlist(setlistItemId: string) {
  const { error } = await supabase
    .from('setlist_items')
    .delete()
    .eq('id', setlistItemId)

  if (error) {
    console.error('Error removing song from setlist:', error)
    throw error
  }

  return true
}

export async function updateSetlistItemPosition(setlistItemId: string, position: number) {
  const { data, error } = await supabase
    .from('setlist_items')
    .update({ position })
    .eq('id', setlistItemId)
    .select()
    .single()

  if (error) {
    console.error('Error updating setlist item position:', error)
    throw error
  }

  return data
}
