import { supabase } from './supabase'

// Tipos para estatísticas
export type SongStats = {
  id: string
  number: number
  title: string
  song_type: 'folder' | 'hymnal' | 'other'
  times_used: number
  first_used: string | null
  last_used: string | null
}

export type MonthlyStats = {
  month: string
  total_services: number
  total_songs: number
  folder_songs: number
  hymnal_songs: number
}

export type PeriodStats = {
  period: 'month' | 'semester' | 'year'
  total_songs: number
  total_services: number
  songs_by_type: {
    folder: number
    hymnal: number
    other: number
  }
}

export type TopSong = {
  id: string
  number: number
  title: string
  times_used: number
  song_type: 'folder' | 'hymnal' | 'other'
}

export type KeyStats = {
  song_key: string
  count: number
  percentage: number
}

export type ServicePeriodStats = {
  period: 'morning' | 'evening' | 'other'
  count: number
  percentage: number
}

// 1. Estatísticas gerais de uso
export async function getSongUsageStats() {
  const { data, error } = await supabase
    .from('song_usage_stats')
    .select('*')
    .order('times_used', { ascending: false })

  if (error) {
    console.error('Error fetching song usage stats:', error)
    throw error
  }

  return data || []
}

// 2. Estatísticas mensais
export async function getMonthlyStats() {
  const { data, error } = await supabase
    .from('monthly_stats')
    .select('*')
    .order('month', { ascending: false })

  if (error) {
    console.error('Error fetching monthly stats:', error)
    throw error
  }

  return data || []
}

// 3. Quantidade de músicas tocadas em um período
export async function getSongsCountByPeriod(startDate: string, endDate: string) {
  const { data, error } = await supabase
    .from('setlist_items')
    .select(`
      setlists!inner(service_date, id),
      songs!inner(id)
    `)
    .gte('setlists.service_date', startDate)
    .lte('setlists.service_date', endDate)

  if (error) {
    console.error('Error fetching songs count by period:', error)
    throw error
  }

  // Extrair IDs de forma segura
  const songsIds: string[] = []
  const setlistIds: string[] = []
  
  data?.forEach((item: any) => {
    if (item.songs?.id) {
      songsIds.push(item.songs.id)
    }
    if (item.setlists?.id) {
      setlistIds.push(item.setlists.id)
    }
  })

  return {
    total_songs: data?.length || 0,
    unique_songs: new Set(songsIds).size,
    services: new Set(setlistIds).size
  }
}

// 4. Top 5 músicas mais tocadas em um período
export async function getTopSongsByPeriod(startDate?: string, endDate?: string, limit: number = 5) {
  let query = supabase
    .from('setlist_items')
    .select(`
      song_id,
      songs!inner(id, number, title, song_type),
      setlists!inner(service_date)
    `)

  if (startDate) {
    query = query.gte('setlists.service_date', startDate)
  }
  if (endDate) {
    query = query.lte('setlists.service_date', endDate)
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching top songs by period:', error)
    throw error
  }

  // Agrupar por música e contar
  const songCounts = new Map<string, { song: any; count: number }>()
  
  data?.forEach((item: any) => {
    if (item.songs) {
      const songId = item.songs.id
      const current = songCounts.get(songId)
      if (current) {
        current.count += 1
      } else {
        songCounts.set(songId, {
          song: item.songs,
          count: 1
        })
      }
    }
  })

  // Converter para array e ordenar
  const sortedSongs = Array.from(songCounts.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
    .map(item => ({
      id: item.song.id,
      number: item.song.number,
      title: item.song.title,
      song_type: item.song.song_type,
      times_used: item.count
    }))

  return sortedSongs
}

// 5. Músicas menos tocadas em um período
export async function getLeastUsedSongsByPeriod(startDate?: string, endDate?: string, limit: number = 5) {
  const allSongs = await getSongUsageStats()
  
  // Filtrar por período se fornecido
  let filteredSongs = allSongs
  
  if (startDate || endDate) {
    // Para simplificar, usamos a view existente que não tem filtro por período
    // Em produção, seria melhor criar uma view específica
    filteredSongs = allSongs.filter(song => {
      if (startDate && song.first_used && song.first_used < startDate) return false
      if (endDate && song.last_used && song.last_used > endDate) return false
      return true
    })
  }

  // Ordenar por menos usadas
  const sortedSongs = filteredSongs
    .sort((a, b) => a.times_used - b.times_used)
    .slice(0, limit)
    .map(song => ({
      id: song.id,
      number: song.number,
      title: song.title,
      song_type: song.song_type,
      times_used: song.times_used
    }))

  return sortedSongs
}

// 6. Músicas tocadas em uma data específica
export async function getSongsByDate(date: string) {
  const { data, error } = await supabase
    .from('setlists')
    .select(`
      id,
      service_date,
      period,
      setlist_items(
        id,
        position,
        songs(id, number, title, song_key, song_type)
      )
    `)
    .eq('service_date', date)
    .order('period')

  if (error) {
    console.error('Error fetching songs by date:', error)
    throw error
  }

  return data || []
}

// 7. Músicas novas em um ano (primeira vez tocadas naquele ano)
export async function getNewSongsInYear(year: number) {
  const startDate = `${year}-01-01`
  const endDate = `${year}-12-31`

  const { data, error } = await supabase
    .from('song_usage_stats')
    .select('*')
    .gte('first_used', startDate)
    .lte('first_used', endDate)
    .order('first_used', { ascending: false })

  if (error) {
    console.error('Error fetching new songs in year:', error)
    throw error
  }

  return data || []
}

// 8. Número de cultos por período (manhã/noite)
export async function getServicesByPeriod(startDate?: string, endDate?: string) {
  let query = supabase
    .from('setlists')
    .select('period, service_date')

  if (startDate) {
    query = query.gte('service_date', startDate)
  }
  if (endDate) {
    query = query.lte('service_date', endDate)
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching services by period:', error)
    throw error
  }

  const counts = {
    morning: 0,
    evening: 0,
    other: 0,
    total: 0
  }

  data?.forEach(service => {
    counts.total += 1
    if (service.period === 'morning') counts.morning += 1
    else if (service.period === 'evening') counts.evening += 1
    else counts.other += 1
  })

  return {
    ...counts,
    morning_percentage: counts.total > 0 ? (counts.morning / counts.total) * 100 : 0,
    evening_percentage: counts.total > 0 ? (counts.evening / counts.total) * 100 : 0,
    other_percentage: counts.total > 0 ? (counts.other / counts.total) * 100 : 0
  }
}

// 9. Distribuição de tipos (pasta vs hinário)
export async function getSongTypeDistribution(startDate?: string, endDate?: string) {
  let query = supabase
    .from('setlist_items')
    .select(`
      songs (song_type),
      setlists (service_date)
    `)

  if (startDate) {
    query = query.gte('setlists.service_date', startDate)
  }
  if (endDate) {
    query = query.lte('setlists.service_date', endDate)
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching song type distribution:', error)
    throw error
  }

  const counts = {
    folder: 0,
    hymnal: 0,
    other: 0,
    total: 0
  }

  data?.forEach((item: any) => {
    if (item.songs?.song_type) {
      counts.total += 1
      if (item.songs.song_type === 'folder') counts.folder += 1
      else if (item.songs.song_type === 'hymnal') counts.hymnal += 1
      else counts.other += 1
    }
  })

  return {
    ...counts,
    folder_percentage: counts.total > 0 ? (counts.folder / counts.total) * 100 : 0,
    hymnal_percentage: counts.total > 0 ? (counts.hymnal / counts.total) * 100 : 0,
    other_percentage: counts.total > 0 ? (counts.other / counts.total) * 100 : 0
  }
}

// 10. Frequência de uso por tonalidade
export async function getKeyUsageStats(startDate?: string, endDate?: string) {
  let query = supabase
    .from('setlist_items')
    .select(`
      songs!inner(song_key),
      setlists!inner(service_date)
    `)
    .not('songs.song_key', 'is', null)

  if (startDate) {
    query = query.gte('setlists.service_date', startDate)
  }
  if (endDate) {
    query = query.lte('setlists.service_date', endDate)
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching key usage stats:', error)
    throw error
  }

  const keyCounts = new Map<string, number>()
  let total = 0

  data?.forEach((item: any) => {
    if (item.songs?.song_key) {
      const key = item.songs.song_key.trim()
      const current = keyCounts.get(key) || 0
      keyCounts.set(key, current + 1)
      total += 1
    }
  })

  const sortedKeys = Array.from(keyCounts.entries())
    .map(([song_key, count]) => ({
      song_key,
      count,
      percentage: total > 0 ? (count / total) * 100 : 0
    }))
    .sort((a, b) => b.count - a.count)

  return sortedKeys
}

// 12. Detalhes completos de músicas em um período
export async function getSongsDetailsByPeriod(startDate: string, endDate: string) {
  const { data, error } = await supabase
    .from('setlist_items')
    .select(`
      id,
      position,
      setlists!inner(
        id,
        service_date,
        period
      ),
      songs!inner(
        id,
        number,
        title,
        song_type,
        song_key
      )
    `)
    .gte('setlists.service_date', startDate)
    .lte('setlists.service_date', endDate)
    .order('service_date', { foreignTable: 'setlists', ascending: false })

  if (error) {
    console.error('Error fetching songs details by period:', error)
    throw error
  }

  return data || []
}

// 13. Detalhes completos de cultos em um período
export async function getServicesDetailsByPeriod(startDate: string, endDate: string) {
  const { data, error } = await supabase
    .from('setlists')
    .select(`
      id,
      service_date,
      period,
      observations,
      setlist_items(
        id,
        position,
        songs(
          id,
          number,
          title,
          song_type
        )
      )
    `)
    .gte('service_date', startDate)
    .lte('service_date', endDate)
    .order('service_date', { ascending: false })

  if (error) {
    console.error('Error fetching services details by period:', error)
    throw error
  }

  return data || []
}

// 14. Ranking completo de músicas em um período
export async function getFullSongRankingByPeriod(startDate: string, endDate: string) {
  const { data, error } = await supabase
    .from('setlist_items')
    .select(`
      song_id,
      songs!inner(id, number, title, song_type),
      setlists!inner(service_date)
    `)
    .gte('setlists.service_date', startDate)
    .lte('setlists.service_date', endDate)

  if (error) {
    console.error('Error fetching full song ranking by period:', error)
    throw error
  }

  // Agrupar por música e contar
  const songCounts = new Map<string, { song: any; count: number; dates: string[] }>()
  
  data?.forEach((item: any) => {
    if (item.songs && item.setlists) {
      const songId = item.songs.id
      const current = songCounts.get(songId)
      const date = item.setlists.service_date
      
      if (current) {
        current.count += 1
        if (!current.dates.includes(date)) {
          current.dates.push(date)
        }
      } else {
        songCounts.set(songId, {
          song: item.songs,
          count: 1,
          dates: [date]
        })
      }
    }
  })

  // Converter para array e ordenar
  const sortedSongs = Array.from(songCounts.values())
    .sort((a, b) => b.count - a.count)
    .map(item => ({
      id: item.song.id,
      number: item.song.number,
      title: item.song.title,
      song_type: item.song.song_type,
      times_used: item.count,
      dates: item.dates.sort().reverse()
    }))

  return sortedSongs
}

// 15. Estatísticas resumidas para dashboard
export async function getDashboardStats() {
  const currentDate = new Date()
  const currentYear = currentDate.getFullYear()
  const currentMonth = currentDate.getMonth() + 1
  
  // Primeiro dia do mês atual
  const firstDayOfMonth = `${currentYear}-${currentMonth.toString().padStart(2, '0')}-01`
  // Último dia do mês atual
  const lastDayOfMonth = new Date(currentYear, currentMonth, 0).toISOString().split('T')[0]
  
  // Primeiro dia do ano atual
  const firstDayOfYear = `${currentYear}-01-01`
  // Último dia do ano atual
  const lastDayOfYear = `${currentYear}-12-31`

  // Calcular 6 meses atrás para o semestre
  const sixMonthsAgo = new Date(currentDate)
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)
  const firstDayOfSemester = sixMonthsAgo.toISOString().split('T')[0]

  const [
    monthlyStats,
    yearlyStats,
    semesterStats,
    topSongsMonth,
    topSongsYear,
    servicesByPeriod,
    typeDistribution,
    keyStats
  ] = await Promise.all([
    getSongsCountByPeriod(firstDayOfMonth, lastDayOfMonth),
    getSongsCountByPeriod(firstDayOfYear, lastDayOfYear),
    getSongsCountByPeriod(firstDayOfSemester, lastDayOfMonth),
    getTopSongsByPeriod(firstDayOfMonth, lastDayOfMonth, 5),
    getTopSongsByPeriod(firstDayOfYear, lastDayOfYear, 5),
    getServicesByPeriod(firstDayOfYear, lastDayOfYear),
    getSongTypeDistribution(firstDayOfYear, lastDayOfYear),
    getKeyUsageStats(firstDayOfYear, lastDayOfYear)
  ])

  return {
    monthly: monthlyStats,
    yearly: yearlyStats,
    semester: semesterStats,
    topSongsMonth,
    topSongsYear,
    servicesByPeriod,
    typeDistribution,
    keyStats: keyStats.slice(0, 10) // Top 10 tonalidades
  }
}
