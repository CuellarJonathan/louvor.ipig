'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { BarChart3, Music, TrendingUp, TrendingDown, Users, FileText, Key, Loader2, Eye } from 'lucide-react'
import { getDashboardStats, getTopSongsByPeriod, getLeastUsedSongsByPeriod, type TopSong } from '@/lib/stats'
import { format, subMonths, startOfMonth, endOfMonth, startOfYear, endOfYear } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { StatsDetailModal } from '@/components/stats-detail-modal'

export default function StatsPage() {
  const [loading, setLoading] = useState(true)
  const [dashboardStats, setDashboardStats] = useState<any>(null)
  const [topSongsCustom, setTopSongsCustom] = useState<TopSong[]>([])
  const [leastSongsCustom, setLeastSongsCustom] = useState<TopSong[]>([])
  const [customStartDate, setCustomStartDate] = useState(format(subMonths(new Date(), 1), 'yyyy-MM-dd'))
  const [customEndDate, setCustomEndDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [activeTab, setActiveTab] = useState('overview')
  
  // Estados para modais
  const [modalOpen, setModalOpen] = useState(false)
  const [modalType, setModalType] = useState<'monthly-songs' | 'yearly-songs' | 'yearly-services' | 'full-ranking'>('monthly-songs')
  const [modalTitle, setModalTitle] = useState('')
  const [modalPeriod, setModalPeriod] = useState({
    startDate: '',
    endDate: '',
    label: ''
  })

  useEffect(() => {
    loadDashboardStats()
  }, [])

  const loadDashboardStats = async () => {
    setLoading(true)
    try {
      const stats = await getDashboardStats()
      setDashboardStats(stats)
    } catch (error) {
      console.error('Error loading dashboard stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadCustomPeriodStats = async () => {
    try {
      const [topSongs, leastSongs] = await Promise.all([
        getTopSongsByPeriod(customStartDate, customEndDate, 5),
        getLeastUsedSongsByPeriod(customStartDate, customEndDate, 5)
      ])
      setTopSongsCustom(topSongs)
      setLeastSongsCustom(leastSongs)
    } catch (error) {
      console.error('Error loading custom period stats:', error)
    }
  }

  const openModal = (
    type: 'monthly-songs' | 'yearly-songs' | 'yearly-services' | 'full-ranking',
    title: string,
    startDate: string,
    endDate: string,
    label: string
  ) => {
    setModalType(type)
    setModalTitle(title)
    setModalPeriod({
      startDate,
      endDate,
      label
    })
    setModalOpen(true)
  }

  const getCurrentMonthPeriod = () => {
    const now = new Date()
    const startDate = format(startOfMonth(now), 'yyyy-MM-dd')
    const endDate = format(endOfMonth(now), 'yyyy-MM-dd')
    const label = format(now, 'MMMM yyyy', { locale: ptBR })
    return { startDate, endDate, label }
  }

  const getCurrentYearPeriod = () => {
    const now = new Date()
    const startDate = format(startOfYear(now), 'yyyy-MM-dd')
    const endDate = format(endOfYear(now), 'yyyy-MM-dd')
    const label = format(now, 'yyyy', { locale: ptBR })
    return { startDate, endDate, label }
  }

  if (loading || !dashboardStats) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Carregando estatísticas...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Estatísticas do Ministério de Louvor</h1>
          <p className="text-muted-foreground">
            Análise de uso de músicas, cultos e métricas do ministério
          </p>
        </div>
        <div className="flex items-center gap-2">
          <BarChart3 className="h-8 w-8 text-primary" />
        </div>
      </div>

      {/* Cards de resumo */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Músicas este Mês</CardTitle>
              <Music className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardStats.monthly.total_songs}</div>
            <p className="text-xs text-muted-foreground mb-2">
              {dashboardStats.monthly.unique_songs} músicas únicas
            </p>
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full mt-2"
              onClick={() => {
                const period = getCurrentMonthPeriod()
                openModal('monthly-songs', 'Músicas deste Mês', period.startDate, period.endDate, period.label)
              }}
            >
              <Eye className="h-3 w-3 mr-1" />
              Ver detalhes
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Músicas este Ano</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardStats.yearly.total_songs}</div>
            <p className="text-xs text-muted-foreground mb-2">
              {dashboardStats.yearly.unique_songs} músicas únicas
            </p>
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full mt-2"
              onClick={() => {
                const period = getCurrentYearPeriod()
                openModal('yearly-songs', 'Músicas deste Ano', period.startDate, period.endDate, period.label)
              }}
            >
              <Eye className="h-3 w-3 mr-1" />
              Ver detalhes
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Cultos este Ano</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardStats.servicesByPeriod.total}</div>
            <p className="text-xs text-muted-foreground mb-2">
              {dashboardStats.servicesByPeriod.morning} manhã • {dashboardStats.servicesByPeriod.evening} noite
            </p>
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full mt-2"
              onClick={() => {
                const period = getCurrentYearPeriod()
                openModal('yearly-services', 'Cultos deste Ano', period.startDate, period.endDate, period.label)
              }}
            >
              <Eye className="h-3 w-3 mr-1" />
              Ver detalhes
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Distribuição</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {dashboardStats.typeDistribution.folder_percentage.toFixed(0)}% Pasta
            </div>
            <p className="text-xs text-muted-foreground">
              {dashboardStats.typeDistribution.hymnal_percentage.toFixed(0)}% Hinário
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Abas de navegação */}
      <div className="border-b">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'overview'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground hover:border-gray-300'
            }`}
          >
            Visão Geral
          </button>
          <button
            onClick={() => setActiveTab('rankings')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'rankings'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground hover:border-gray-300'
            }`}
          >
            Rankings Personalizados
          </button>
        </nav>
      </div>

      {/* Conteúdo das abas */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Músicas do Mês */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Top 5 Músicas do Mês</CardTitle>
                    <CardDescription>
                      Músicas mais tocadas no mês atual
                    </CardDescription>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      const period = getCurrentMonthPeriod()
                      openModal('full-ranking', 'Ranking Completo do Mês', period.startDate, period.endDate, period.label)
                    }}
                  >
                    <Eye className="h-3 w-3 mr-1" />
                    Ver ranking completo
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Número</TableHead>
                      <TableHead>Título</TableHead>
                      <TableHead>Vezes</TableHead>
                      <TableHead>Tipo</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dashboardStats.topSongsMonth.map((song: TopSong) => (
                      <TableRow key={song.id}>
                        <TableCell className="font-medium">{song.number}</TableCell>
                        <TableCell>{song.title}</TableCell>
                        <TableCell>{song.times_used}</TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            song.song_type === 'folder' 
                              ? 'bg-blue-100 text-blue-800' 
                              : 'bg-green-100 text-green-800'
                          }`}>
                            {song.song_type === 'folder' ? 'Pasta' : 'Hinário'}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Top Músicas do Ano */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Top 5 Músicas do Ano</CardTitle>
                    <CardDescription>
                      Músicas mais tocadas no ano atual
                    </CardDescription>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      const period = getCurrentYearPeriod()
                      openModal('full-ranking', 'Ranking Completo do Ano', period.startDate, period.endDate, period.label)
                    }}
                  >
                    <Eye className="h-3 w-3 mr-1" />
                    Ver ranking completo
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Número</TableHead>
                      <TableHead>Título</TableHead>
                      <TableHead>Vezes</TableHead>
                      <TableHead>Tipo</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dashboardStats.topSongsYear.map((song: TopSong) => (
                      <TableRow key={song.id}>
                        <TableCell className="font-medium">{song.number}</TableCell>
                        <TableCell>{song.title}</TableCell>
                        <TableCell>{song.times_used}</TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            song.song_type === 'folder' 
                              ? 'bg-blue-100 text-blue-800' 
                              : 'bg-green-100 text-green-800'
                          }`}>
                            {song.song_type === 'folder' ? 'Pasta' : 'Hinário'}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Distribuição por Período */}
            <Card>
              <CardHeader>
                <CardTitle>Cultos por Período</CardTitle>
                <CardDescription>
                  Distribuição de cultos (manhã/noite)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Manhã</span>
                      <span className="text-sm font-medium">
                        {dashboardStats.servicesByPeriod.morning} ({dashboardStats.servicesByPeriod.morning_percentage.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-blue-500" 
                        style={{ width: `${dashboardStats.servicesByPeriod.morning_percentage}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Noite</span>
                      <span className="text-sm font-medium">
                        {dashboardStats.servicesByPeriod.evening} ({dashboardStats.servicesByPeriod.evening_percentage.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-green-500" 
                        style={{ width: `${dashboardStats.servicesByPeriod.evening_percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Top Tonalidades */}
            <Card>
              <CardHeader>
                <CardTitle>Top Tonalidades</CardTitle>
                <CardDescription>
                  Tonalidades mais usadas no ano
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tonalidade</TableHead>
                      <TableHead>Vezes</TableHead>
                      <TableHead>Percentual</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dashboardStats.keyStats.map((key: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <Key className="h-4 w-4" />
                            {key.song_key || 'Não definida'}
                          </div>
                        </TableCell>
                        <TableCell>{key.count}</TableCell>
                        <TableCell>{key.percentage.toFixed(1)}%</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'rankings' && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Rankings Personalizados</CardTitle>
              <CardDescription>
                Configure o período para ver rankings específicos
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="space-y-2">
                  <Label htmlFor="start-date">Data Inicial</Label>
                  <Input
                    id="start-date"
                    type="date"
                    value={customStartDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end-date">Data Final</Label>
                  <Input
                    id="end-date"
                    type="date"
                    value={customEndDate}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex gap-2 mb-6">
                <Button onClick={loadCustomPeriodStats}>
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Gerar Rankings
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => {
                    if (customStartDate && customEndDate) {
                      const label = `${format(new Date(customStartDate), 'dd/MM/yyyy')} até ${format(new Date(customEndDate), 'dd/MM/yyyy')}`
                      openModal('full-ranking', 'Ranking Completo', customStartDate, customEndDate, label)
                    } else {
                      alert('Selecione um período primeiro')
                    }
                  }}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Ver Ranking Completo
                </Button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Mais Tocadas */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4" />
                      Mais Tocadas
                    </CardTitle>
                    <CardDescription>
                      Top 5 no período selecionado
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {topSongsCustom.length > 0 ? (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Número</TableHead>
                            <TableHead>Título</TableHead>
                            <TableHead>Vezes</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {topSongsCustom.map((song) => (
                            <TableRow key={song.id}>
                              <TableCell className="font-medium">{song.number}</TableCell>
                              <TableCell>{song.title}</TableCell>
                              <TableCell>{song.times_used}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        Selecione um período e clique em "Gerar Rankings"
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Menos Tocadas */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingDown className="h-4 w-4" />
                      Menos Tocadas
                    </CardTitle>
                    <CardDescription>
                      Bottom 5 no período selecionado
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {leastSongsCustom.length > 0 ? (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Número</TableHead>
                            <TableHead>Título</TableHead>
                            <TableHead>Vezes</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {leastSongsCustom.map((song) => (
                            <TableRow key={song.id}>
                              <TableCell className="font-medium">{song.number}</TableCell>
                              <TableCell>{song.title}</TableCell>
                              <TableCell>{song.times_used}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        Selecione um período e clique em "Gerar Rankings"
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Modal de detalhes */}
      <StatsDetailModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        type={modalType}
        title={modalTitle}
        period={modalPeriod}
      />
    </div>
  )
}
