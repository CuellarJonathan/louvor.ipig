'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Search, Music, Plus, Filter, Edit, Trash2, FileMusic, Loader2 } from 'lucide-react'
import { getSongs, deleteSong, getSongStats, type Song } from '@/lib/songs'
import { SongForm } from '@/components/song-form'
import { toast } from 'sonner'

export default function SongsPage() {
  const [songs, setSongs] = useState<Song[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [songType, setSongType] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [pageSize] = useState(10)
  const [stats, setStats] = useState({ total: 0, folderCount: 0, hymnalCount: 0, otherCount: 0 })
  const [showNewSongDialog, setShowNewSongDialog] = useState(false)
  const [editingSong, setEditingSong] = useState<Song | null>(null)
  const [showChordDialog, setShowChordDialog] = useState(false)
  const [selectedSong, setSelectedSong] = useState<Song | null>(null)

  const loadSongs = async () => {
    setLoading(true)
    try {
      const result = await getSongs({ page, pageSize, search, songType })
      setSongs(result.songs)
      setTotal(result.total)
    } catch (error: any) {
      toast.error(`Erro ao carregar músicas: ${error.message}`)
      console.error('Erro detalhado:', error)
      // Limpar lista em caso de erro
      setSongs([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }

  const loadStats = async () => {
    try {
      const statsData = await getSongStats()
      setStats(statsData)
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error)
    }
  }

  // Carregar dados iniciais
  useEffect(() => {
    loadSongs()
    loadStats()
  }, [])

  // Debounce para busca em tempo real
  useEffect(() => {
    const timer = setTimeout(() => {
      loadSongs()
      loadStats() // Atualizar estatísticas quando filtros mudarem
    }, 500) // 500ms debounce

    return () => clearTimeout(timer)
  }, [search, songType, page])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    // loadSongs será chamado pelo useEffect acima
  }

  const handleFilterChange = (type: string) => {
    setSongType(type)
    setPage(1)
    // loadSongs será chamado pelo useEffect acima
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta música?')) return
    
    try {
      await deleteSong(id)
      toast.success('Música excluída com sucesso')
      loadSongs()
      loadStats()
    } catch (error) {
      toast.error('Erro ao excluir música')
      console.error(error)
    }
  }

  const handleNewSong = () => {
    setShowNewSongDialog(true)
  }

  const handleEdit = (song: Song) => {
    setEditingSong(song)
  }

  const handleChord = (song: Song) => {
    setSelectedSong(song)
    setShowChordDialog(true)
  }

  const handleFormSuccess = () => {
    setShowNewSongDialog(false)
    setEditingSong(null)
    loadSongs()
    loadStats()
  }

  const handleChordUpload = () => {
    if (selectedSong) {
      toast.info(`Upload de cifra para: ${selectedSong.title}`)
      // Implementar upload de arquivo aqui
    }
    setShowChordDialog(false)
    setSelectedSong(null)
  }

  const totalPages = Math.ceil(total / pageSize)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Músicas</h1>
          <p className="text-muted-foreground">
            Gerencie o repertório completo de músicas e hinos
          </p>
        </div>
        <Dialog open={showNewSongDialog} onOpenChange={setShowNewSongDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nova Música
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Nova Música</DialogTitle>
              <DialogDescription>
                Preencha os detalhes da nova música
              </DialogDescription>
            </DialogHeader>
            <SongForm onSuccess={handleFormSuccess} onCancel={() => setShowNewSongDialog(false)} />
          </DialogContent>
        </Dialog>

        <Dialog open={!!editingSong} onOpenChange={(open) => !open && setEditingSong(null)}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Editar Música</DialogTitle>
              <DialogDescription>
                Atualize os detalhes da música
              </DialogDescription>
            </DialogHeader>
            {editingSong && (
              <SongForm 
                song={editingSong} 
                onSuccess={handleFormSuccess} 
                onCancel={() => setEditingSong(null)} 
              />
            )}
          </DialogContent>
        </Dialog>

        <Dialog open={showChordDialog} onOpenChange={setShowChordDialog}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Gerenciar Cifra</DialogTitle>
              <DialogDescription>
                {selectedSong ? `Cifra para: ${selectedSong.title}` : 'Selecione uma música'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <h4 className="font-medium">Upload de arquivo</h4>
                <Input type="file" accept=".pdf,.doc,.docx,.txt,.jpg,.png" />
                <p className="text-xs text-muted-foreground">
                  Formatos suportados: PDF, DOC, DOCX, TXT, JPG, PNG
                </p>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium">Ou insira a cifra manualmente</h4>
                <textarea 
                  className="w-full min-h-[200px] p-2 border rounded-md"
                  placeholder="Cole a cifra aqui..."
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowChordDialog(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleChordUpload}>
                  Salvar Cifra
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtros e Busca</CardTitle>
          <CardDescription>
            Encontre músicas por número, título, tom ou tipo
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Buscar por título, número ou letra..." 
                  className="pl-10"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit">Buscar</Button>
              <Button 
                type="button" 
                variant="outline"
                onClick={() => {
                  setSearch('')
                  setSongType('')
                  setPage(1)
                }}
              >
                Limpar
              </Button>
            </div>
          </form>
          <div className="flex flex-wrap gap-2 mt-4">
            <Button 
              variant={songType === '' ? "default" : "outline"} 
              size="sm"
              onClick={() => handleFilterChange('')}
            >
              Todas ({stats.total})
            </Button>
            <Button 
              variant={songType === 'folder' ? "default" : "outline"} 
              size="sm"
              onClick={() => handleFilterChange('folder')}
            >
              Pasta ({stats.folderCount})
            </Button>
            <Button 
              variant={songType === 'hymnal' ? "default" : "outline"} 
              size="sm"
              onClick={() => handleFilterChange('hymnal')}
            >
              Hinário ({stats.hymnalCount})
            </Button>
            <Button 
              variant={songType === 'other' ? "default" : "outline"} 
              size="sm"
              onClick={() => handleFilterChange('other')}
            >
              Outras ({stats.otherCount})
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Músicas</CardTitle>
          <CardDescription>
            Total: {stats.total} músicas ({stats.folderCount} da pasta + {stats.hymnalCount} do hinário + {stats.otherCount} outras)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2">Carregando músicas...</span>
            </div>
          ) : songs.length === 0 ? (
            <div className="text-center py-12">
              <Music className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">Nenhuma música encontrada</h3>
              <p className="text-muted-foreground mt-2">
                {search || songType ? 'Tente ajustar seus filtros de busca' : 'Adicione sua primeira música'}
              </p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Número</TableHead>
                    <TableHead>Título</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Tom</TableHead>
                    <TableHead>Autor</TableHead>
                    <TableHead>Cifra</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {songs.map((song) => (
                    <TableRow key={song.id}>
                      <TableCell className="font-medium">{song.number}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Music className="h-4 w-4 text-muted-foreground" />
                          {song.title}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          song.song_type === 'folder' 
                            ? 'bg-blue-100 text-blue-800' 
                            : song.song_type === 'hymnal'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {song.song_type === 'folder' ? 'Pasta' : song.song_type === 'hymnal' ? 'Hinário' : 'Outro'}
                        </span>
                      </TableCell>
                      <TableCell>{song.song_key || '-'}</TableCell>
                      <TableCell>{song.author || '-'}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          song.tags?.includes('cifra') 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {song.tags?.includes('cifra') ? 'Disponível' : 'Não disponível'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => handleEdit(song)}>
                            <Edit className="h-3 w-3 mr-1" />
                            Editar
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleChord(song)}>
                            <FileMusic className="h-3 w-3 mr-1" />
                            Cifra
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleDelete(song.id)}>
                            <Trash2 className="h-3 w-3 mr-1" />
                            Excluir
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-muted-foreground">
                  Mostrando {songs.length} de {total} músicas (página {page} de {totalPages})
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page <= 1}
                  >
                    Anterior
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages}
                  >
                    Próxima
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
