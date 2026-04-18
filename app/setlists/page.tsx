'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Calendar, Plus, Edit, Trash2, Music, Loader2, Users } from 'lucide-react'
import Link from 'next/link'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { toast } from 'sonner'
import { getSetlists, deleteSetlist, type Setlist as SetlistType } from '@/lib/setlists'
import { SetlistSongsModal } from '@/components/setlist-songs-modal'

type SetlistWithCount = SetlistType & {
  song_count?: number
  member_count?: number
}

export default function SetlistsPage() {
  const [setlists, setSetlists] = useState<SetlistWithCount[]>([])
  const [loading, setLoading] = useState(true)

  const loadSetlists = async () => {
    setLoading(true)
    try {
      const result = await getSetlists({ page: 1, pageSize: 50 })
      setSetlists(result.setlists)
    } catch (error: any) {
      toast.error(`Erro ao carregar escalas: ${error.message}`)
      console.error('Erro detalhado:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSetlists()
  }, [])

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta escala?')) return
    
    try {
      await deleteSetlist(id)
      toast.success('Escala excluída com sucesso')
      loadSetlists()
    } catch (error: any) {
      toast.error(`Erro ao excluir escala: ${error.message}`)
      console.error(error)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return format(date, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })
  }

  const getPeriodLabel = (period: string) => {
    switch (period) {
      case 'morning': return 'Manhã'
      case 'evening': return 'Noite'
      case 'other': return 'Outro'
      default: return period
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Escalas</h1>
          <p className="text-muted-foreground">
            Gerencie as escalas de cultos e domingos
          </p>
        </div>
        <Link href="/setlists/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Nova Escala
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Escalas</CardTitle>
          <CardDescription>
            Total: {setlists.length} escalas cadastradas
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2">Carregando escalas...</span>
            </div>
          ) : setlists.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">Nenhuma escala encontrada</h3>
              <p className="text-muted-foreground mt-2">
                Crie sua primeira escala para começar
              </p>
              <div className="mt-4">
                <Link href="/setlists/new">
                  <Button>Criar Primeira Escala</Button>
                </Link>
              </div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Período</TableHead>
                  <TableHead>Observações</TableHead>
                  <TableHead>Músicas</TableHead>
                  <TableHead>Integrantes</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {setlists.map((setlist) => (
                  <TableRow key={setlist.id}>
                    <TableCell className="font-medium">
                      {format(new Date(setlist.service_date), 'dd/MM/yyyy', { locale: ptBR })}
                    </TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        setlist.period === 'morning' 
                          ? 'bg-blue-100 text-blue-800' 
                          : setlist.period === 'evening'
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {getPeriodLabel(setlist.period)}
                      </span>
                    </TableCell>
                    <TableCell>
                      {setlist.observations || '-'}
                    </TableCell>
                    <TableCell>
                      <SetlistSongsModal
                        setlistId={setlist.id}
                        trigger={
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-auto p-0 hover:bg-transparent"
                          >
                            <div className="flex items-center gap-2 text-primary hover:text-primary/80">
                              <Music className="h-4 w-4" />
                              <span className="font-medium">
                                {setlist.song_count || 0}
                              </span>
                            </div>
                          </Button>
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <SetlistSongsModal
                        setlistId={setlist.id}
                        trigger={
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-auto p-0 hover:bg-transparent"
                          >
                            <div className="flex items-center gap-2 text-primary hover:text-primary/80">
                              <Users className="h-4 w-4" />
                              <span className="font-medium">
                                {setlist.member_count || 0}
                              </span>
                            </div>
                          </Button>
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Link href={`/setlists/${setlist.id}`}>
                          <Button 
                            variant="outline" 
                            size="icon"
                            className="h-8 w-8 text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button 
                          variant="outline" 
                          size="icon"
                          className="h-8 w-8 text-red-600 hover:text-red-800 hover:bg-red-50"
                          onClick={() => handleDelete(setlist.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Próximas Escalas</CardTitle>
            <CardDescription>
              Cultos agendados para os próximos dias
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {setlists
                .filter(s => new Date(s.service_date) >= new Date())
                .sort((a, b) => new Date(a.service_date).getTime() - new Date(b.service_date).getTime())
                .slice(0, 3)
                .map((setlist) => (
                  <div key={setlist.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{formatDate(setlist.service_date)}</p>
                      <p className="text-sm text-muted-foreground capitalize">
                        {getPeriodLabel(setlist.period)} • {setlist.song_count || 0} músicas
                      </p>
                    </div>
                    <Link href={`/setlists/${setlist.id}`}>
                      <Button variant="outline" size="sm">
                        Ver
                      </Button>
                    </Link>
                  </div>
                ))}
              {setlists.filter(s => new Date(s.service_date) >= new Date()).length === 0 && (
                <p className="text-center text-muted-foreground py-4">
                  Nenhuma escala futura agendada
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Estatísticas</CardTitle>
            <CardDescription>
              Resumo das escalas cadastradas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Total de escalas</span>
                <span className="font-bold text-2xl">{setlists.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Escalas pela manhã</span>
                <span className="font-bold">
                  {setlists.filter(s => s.period === 'morning').length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Escalas à noite</span>
                <span className="font-bold">
                  {setlists.filter(s => s.period === 'evening').length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Músicas totais</span>
                <span className="font-bold">
                  {setlists.reduce((acc, s) => acc + (s.song_count || 0), 0)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
