'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'
import { ArrowLeft, Music, Plus, Trash2, Edit, ListMusic } from 'lucide-react'
import { getMedleyById, deleteMedley, getMedleySongs, removeSongFromMedley, type Medley } from '@/lib/medleys'
import { getAllSongsSimplified, type SimplifiedSong } from '@/lib/songs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export default function MedleyDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const [medley, setMedley] = useState<Medley | null>(null)
  const [songs, setSongs] = useState<any[]>([])
  const [availableSongs, setAvailableSongs] = useState<SimplifiedSong[]>([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)
  const [selectedSongId, setSelectedSongId] = useState<string>('')
  const [addingSong, setAddingSong] = useState(false)

  useEffect(() => {
    loadMedley()
    loadAvailableSongs()
  }, [id])

  async function loadMedley() {
    try {
      const data = await getMedleyById(id)
      setMedley(data)
      
      const medleySongs = await getMedleySongs(id)
      setSongs(medleySongs)
    } catch (error) {
      console.error('Erro ao carregar medley:', error)
      toast.error('Erro ao carregar medley')
    } finally {
      setLoading(false)
    }
  }

  async function loadAvailableSongs() {
    try {
      const songs = await getAllSongsSimplified()
      setAvailableSongs(songs)
    } catch (error) {
      console.error('Erro ao carregar músicas:', error)
    }
  }

  async function handleDelete() {
    if (!confirm('Tem certeza que deseja excluir esta medley?')) return

    setDeleting(true)
    try {
      await deleteMedley(id)
      toast.success('Medley excluída com sucesso')
      router.push('/medleys')
    } catch (error) {
      console.error('Erro ao excluir medley:', error)
      toast.error('Erro ao excluir medley')
    } finally {
      setDeleting(false)
    }
  }

  async function handleAddSong() {
    if (!selectedSongId) {
      toast.error('Selecione uma música')
      return
    }

    setAddingSong(true)
    try {
      // Usar a função addSongToMedley da lib/medleys
      const { addSongToMedley } = await import('@/lib/medleys')
      await addSongToMedley(id, selectedSongId, songs.length)
      toast.success('Música adicionada à medley')
      setSelectedSongId('')
      loadMedley() // Recarregar a lista de músicas
    } catch (error) {
      console.error('Erro ao adicionar música:', error)
      toast.error('Erro ao adicionar música à medley')
    } finally {
      setAddingSong(false)
    }
  }

  async function handleRemoveSong(songId: string) {
    if (!confirm('Remover esta música da medley?')) return

    try {
      await removeSongFromMedley(id, songId)
      toast.success('Música removida da medley')
      loadMedley() // Recarregar a lista de músicas
    } catch (error) {
      console.error('Erro ao remover música:', error)
      toast.error('Erro ao remover música da medley')
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center gap-2 mb-6">
          <Button variant="outline" size="icon" onClick={() => router.push('/medleys')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-2xl font-bold">Carregando medley...</h1>
        </div>
      </div>
    )
  }

  if (!medley) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center gap-2 mb-6">
          <Button variant="outline" size="icon" onClick={() => router.push('/medleys')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-2xl font-bold">Medley não encontrada</h1>
        </div>
        <p className="text-muted-foreground">A medley que você está procurando não existe ou foi removida.</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => router.push('/medleys')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{medley.name}</h1>
            <p className="text-muted-foreground">
              {medley.description || 'Sem descrição'}
              {medley.song_key && ` • Tom: ${medley.song_key}`}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <Link href={`/medleys/${id}/edit`}>
            <Button variant="outline">
              <Edit className="mr-2 h-4 w-4" />
              Editar
            </Button>
          </Link>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={deleting}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            {deleting ? 'Excluindo...' : 'Excluir'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ListMusic className="h-5 w-5" />
                Músicas na Medley ({songs.length})
              </CardTitle>
              <CardDescription>
                Gerencie as músicas que fazem parte desta medley
              </CardDescription>
            </CardHeader>
            <CardContent>
              {songs.length === 0 ? (
                <div className="text-center py-8">
                  <Music className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">Nenhuma música adicionada</h3>
                  <p className="text-muted-foreground mb-4">
                    Adicione músicas para criar sua medley
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {songs.map((item, index) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-medium">
                          {index + 1}
                        </div>
                        <div>
                          <h4 className="font-medium">{item.song?.title || 'Música desconhecida'}</h4>
                          <p className="text-sm text-muted-foreground">
                            #{item.song?.number} • {item.song?.song_key || 'Sem tom'}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveSong(item.song_id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-6 pt-6 border-t">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="mr-2 h-4 w-4" />
                      Adicionar Música
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Adicionar Música à Medley</DialogTitle>
                      <DialogDescription>
                        Selecione uma música para adicionar a esta medley
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <Select value={selectedSongId} onValueChange={setSelectedSongId}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione uma música" />
                        </SelectTrigger>
                        <SelectContent>
                          {availableSongs.map((song) => (
                            <SelectItem key={song.id} value={song.id}>
                              #{song.number} - {song.title} ({song.song_key || 'Sem tom'})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          onClick={() => setSelectedSongId('')}
                        >
                          Cancelar
                        </Button>
                        <Button
                          onClick={handleAddSong}
                          disabled={!selectedSongId || addingSong}
                        >
                          {addingSong ? 'Adicionando...' : 'Adicionar'}
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Informações</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-muted-foreground">Criada em</h4>
                <p>{new Date(medley.created_at).toLocaleDateString('pt-BR')}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-muted-foreground">Última atualização</h4>
                <p>{new Date(medley.updated_at).toLocaleDateString('pt-BR')}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-muted-foreground">Total de músicas</h4>
                <p className="text-2xl font-bold">{songs.length}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Ações Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link href={`/songs/new?medley=${id}`} className="block">
                <Button variant="outline" className="w-full justify-start">
                  <Plus className="mr-2 h-4 w-4" />
                  Criar Nova Música
                </Button>
              </Link>
              <Link href={`/setlists/new?medley=${id}`} className="block">
                <Button variant="outline" className="w-full justify-start">
                  <Plus className="mr-2 h-4 w-4" />
                  Usar em Escala
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}