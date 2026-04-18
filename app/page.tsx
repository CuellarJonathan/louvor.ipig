'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Music, Calendar, BarChart3, Users, ListMusic, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { getSetlists } from '@/lib/setlists'
import { getSongStats } from '@/lib/songs'
import { getMembers } from '@/lib/members'
import { getMedleyStats } from '@/lib/medleys'

export default function HomePage() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState([
    {
      title: 'Total de Músicas',
      value: '0',
      description: 'Carregando...',
      icon: Music,
      color: 'bg-blue-500',
    },
    {
      title: 'Total de Medleys',
      value: '0',
      description: 'Carregando...',
      icon: ListMusic,
      color: 'bg-purple-500',
    },
    {
      title: 'Cultos este Mês',
      value: '0',
      description: 'Carregando...',
      icon: Calendar,
      color: 'bg-green-500',
    },
    {
      title: 'Usuários Ativos',
      value: '0',
      description: 'Carregando...',
      icon: Users,
      color: 'bg-orange-500',
    },
  ])
  const [recentSetlists, setRecentSetlists] = useState<any[]>([])
  const [monthlyStats, setMonthlyStats] = useState<any>({})

  const loadData = async () => {
    setLoading(true)
    try {
      // Carregar estatísticas de músicas
      const songStats = await getSongStats()
      
      // Carregar estatísticas de medleys
      const medleyStats = await getMedleyStats()
      
      // Carregar estatísticas de membros
      const allMembers = await getMembers({ activeOnly: false })
      const activeMembers = allMembers.filter(m => m.is_active)
      const memberStats = {
        total: allMembers.length,
        active: activeMembers.length
      }
      
      // Carregar escalas recentes
      const today = new Date()
      const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
      const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0)
      
      const setlistsResult = await getSetlists({
        startDate: firstDayOfMonth.toISOString().split('T')[0],
        endDate: lastDayOfMonth.toISOString().split('T')[0],
        page: 1,
        pageSize: 4
      })

      // Contar cultos deste mês
      const thisMonthSetlists = setlistsResult.setlists.filter((setlist: any) => {
        const setlistDate = new Date(setlist.service_date)
        return setlistDate.getMonth() === today.getMonth() && 
               setlistDate.getFullYear() === today.getFullYear()
      })

      // Atualizar estatísticas
      setStats([
        {
          title: 'Total de Músicas',
          value: songStats.total.toString(),
          description: `${songStats.folderCount} da pasta + ${songStats.hymnalCount} do hinário`,
          icon: Music,
          color: 'bg-blue-500',
        },
        {
          title: 'Total de Medleys',
          value: medleyStats.total.toString(),
          description: `${medleyStats.total} medleys cadastradas`,
          icon: ListMusic,
          color: 'bg-purple-500',
        },
        {
          title: 'Cultos este Mês',
          value: thisMonthSetlists.length.toString(),
          description: `${thisMonthSetlists.filter((s: any) => s.period === 'morning').length} manhãs + ${thisMonthSetlists.filter((s: any) => s.period === 'evening').length} noites`,
          icon: Calendar,
          color: 'bg-green-500',
        },
        {
          title: 'Usuários Ativos',
          value: memberStats.active.toString(),
          description: `${memberStats.total} membros no total`,
          icon: Users,
          color: 'bg-orange-500',
        },
      ])

      // Atualizar escalas recentes
      setRecentSetlists(setlistsResult.setlists.slice(0, 4))
      
    } catch (error) {
      console.error('Erro ao carregar dados do dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Bem-vindo ao sistema de gerenciamento do ministério de louvor
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <div className={`${stat.color} p-2 rounded-lg`}>
                  <Icon className="h-4 w-4 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">{stat.description}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Cultos Recentes</CardTitle>
            <CardDescription>Últimas escalas de domingo</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentSetlists.map((setlist, index) => (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium">
                      {new Date(setlist.service_date).toLocaleDateString('pt-BR', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                    <p className="text-sm text-muted-foreground capitalize">
                      {setlist.period === 'morning' ? 'Manhã' : 
                       setlist.period === 'evening' ? 'Noite' : 'Outro'}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm">{setlist.song_count || 0} músicas</span>
                    <Link href={`/setlists/${setlist.id}`}>
                      <Button variant="outline" size="sm">
                        Ver detalhes
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4">
              <Link href="/setlists">
                <Button className="w-full">Ver todas as escalas</Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ações Rápidas</CardTitle>
            <CardDescription>Atalhos para tarefas frequentes</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Link href="/songs">
              <Button className="w-full justify-start">
                <Music className="mr-2 h-4 w-4" />
                Gerenciar Músicas
              </Button>
            </Link>
            <Link href="/setlists/new">
              <Button className="w-full justify-start">
                <Calendar className="mr-2 h-4 w-4" />
                Criar Nova Escala
              </Button>
            </Link>
            <Link href="/stats">
              <Button className="w-full justify-start">
                <BarChart3 className="mr-2 h-4 w-4" />
                Ver Estatísticas
              </Button>
            </Link>
            <Link href="/chords">
              <Button className="w-full justify-start">
                <Music className="mr-2 h-4 w-4" />
                Gerenciar Cifras
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
