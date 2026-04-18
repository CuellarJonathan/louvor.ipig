'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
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
import { Search, Music, Plus, Filter, Edit, Trash2, Loader2, ListMusic, Eye } from 'lucide-react'
import { toast } from 'sonner'
import { MedleyForm } from '@/components/medley-form'
import { getMedleys, deleteMedley, type Medley } from '@/lib/medleys'

export default function MedleysPage() {
  const [medleys, setMedleys] = useState<Medley[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [pageSize] = useState(10)
  const [showNewMedleyDialog, setShowNewMedleyDialog] = useState(false)
  const [editingMedley, setEditingMedley] = useState<Medley | null>(null)

  const loadMedleys = async () => {
    setLoading(true)
    try {
      const result = await getMedleys({ page, pageSize, search })
      setMedleys(result.medleys)
      setTotal(result.total)
    } catch (error: any) {
      toast.error(`Erro ao carregar medleys: ${error.message}`)
      console.error('Erro detalhado:', error)
      setMedleys([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }

  // Carregar dados iniciais
  useEffect(() => {
    loadMedleys()
  }, [])

  // Debounce para busca em tempo real
  useEffect(() => {
    const timer = setTimeout(() => {
      loadMedleys()
    }, 500)

    return () => clearTimeout(timer)
  }, [search, page])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta medley?')) return
    
    try {
      await deleteMedley(id)
      toast.success('Medley excluída com sucesso')
      loadMedleys()
    } catch (error) {
      toast.error('Erro ao excluir medley')
      console.error(error)
    }
  }

  const handleNewMedley = () => {
    setShowNewMedleyDialog(true)
  }

  const handleEdit = (medley: Medley) => {
    setEditingMedley(medley)
  }

  const handleFormSuccess = () => {
    setShowNewMedleyDialog(false)
    setEditingMedley(null)
    loadMedleys()
  }

  const totalPages = Math.ceil(total / pageSize)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Medleys</h1>
          <p className="text-muted-foreground">
            Gerencie coleções reutilizáveis de músicas (medleys)
          </p>
        </div>
        <Dialog open={showNewMedleyDialog} onOpenChange={setShowNewMedleyDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nova Medley
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Nova Medley</DialogTitle>
              <DialogDescription>
                Crie uma nova coleção de músicas (medley)
              </DialogDescription>
            </DialogHeader>
            <MedleyForm onSuccess={handleFormSuccess} onCancel={() => setShowNewMedleyDialog(false)} />
          </DialogContent>
        </Dialog>

        <Dialog open={!!editingMedley} onOpenChange={(open) => !open && setEditingMedley(null)}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Editar Medley</DialogTitle>
              <DialogDescription>
                Atualize os detalhes da medley
              </DialogDescription>
            </DialogHeader>
            {editingMedley && (
              <MedleyForm 
                medley={editingMedley} 
                onSuccess={handleFormSuccess} 
                onCancel={() => setEditingMedley(null)} 
              />
            )}
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtros e Busca</CardTitle>
          <CardDescription>
            Encontre medleys por nome, descrição ou tom
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Buscar por nome, descrição ou tom..." 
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
                  setPage(1)
                }}
              >
                Limpar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Medleys</CardTitle>
          <CardDescription>
            Total: {total} medleys
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2">Carregando medleys...</span>
            </div>
          ) : medleys.length === 0 ? (
            <div className="text-center py-12">
              <ListMusic className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">Nenhuma medley encontrada</h3>
              <p className="text-muted-foreground mt-2">
                {search ? 'Tente ajustar seus filtros de busca' : 'Crie sua primeira medley'}
              </p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Tom</TableHead>
                    <TableHead>Músicas</TableHead>
                    <TableHead>Criado em</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {medleys.map((medley) => (
                    <TableRow key={medley.id}>
                      <TableCell className="font-medium">
                        <Link href={`/medleys/${medley.id}`} className="hover:underline">
                          <div className="flex items-center gap-2">
                            <ListMusic className="h-4 w-4 text-muted-foreground" />
                            {medley.name}
                          </div>
                        </Link>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">{medley.description || '-'}</TableCell>
                      <TableCell>{medley.song_key || '-'}</TableCell>
                      <TableCell>
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {medley.songs_count || 0} músicas
                        </span>
                      </TableCell>
                      <TableCell>
                        {new Date(medley.created_at).toLocaleDateString('pt-BR')}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Link href={`/medleys/${medley.id}`}>
                            <Button variant="outline" size="sm">
                              <Eye className="h-3 w-3 mr-1" />
                              Ver
                            </Button>
                          </Link>
                          <Button variant="outline" size="sm" onClick={() => handleEdit(medley)}>
                            <Edit className="h-3 w-3 mr-1" />
                            Editar
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleDelete(medley.id)}>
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
                  Mostrando {medleys.length} de {total} medleys (página {page} de {totalPages})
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