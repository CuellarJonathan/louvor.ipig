'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Music, Users, Loader2 } from 'lucide-react'
import { getSetlistById } from '@/lib/setlists'
import { getSetlistMembers } from '@/lib/members'

interface SetlistSongsModalProps {
  setlistId: string
  trigger: React.ReactNode
}

export function SetlistSongsModal({ setlistId, trigger }: SetlistSongsModalProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [songs, setSongs] = useState<any[]>([])
  const [members, setMembers] = useState<any[]>([])

  // Interface para integrante agrupado
  interface GroupedMember {
    id: string
    memberId: string
    memberName: string
    instrumentos: string[]
    funcao: string
    papeis: string[]
    setlistMemberIds: string[]
  }

  // Função para agrupar integrantes por member_id
  const groupMembersByMemberId = (members: any[]): GroupedMember[] => {
    const grouped: Record<string, GroupedMember> = {}
    
    members.forEach((member) => {
      const memberId = member.member_id
      if (!grouped[memberId]) {
        grouped[memberId] = {
          id: member.id,
          memberId: memberId,
          memberName: member.members?.name || 'Integrante não encontrado',
          instrumentos: member.members?.instrumentos || [],
          funcao: member.funcao || 'Integrante', // Usa a função específica da escala
          papeis: [member.papel],
          setlistMemberIds: [member.id]
        }
      } else {
        // Adicionar papel à lista de papeis
        if (!grouped[memberId].papeis.includes(member.papel)) {
          grouped[memberId].papeis.push(member.papel)
        }
        // Adicionar ID à lista de IDs
        grouped[memberId].setlistMemberIds.push(member.id)
      }
    })
    
    return Object.values(grouped)
  }

  const loadData = async () => {
    if (!open) return
    
    setLoading(true)
    try {
      // Carregar itens da escala (músicas e medleys)
      const setlist = await getSetlistById(setlistId)
      const items = setlist.setlist_items?.map((item: any) => ({
        id: item.id,
        position: item.position,
        item_type: item.item_type,
        song: item.songs,
        medley: item.medleys
      })) || []
      setSongs(items)

      // Carregar integrantes
      const setlistMembers = await getSetlistMembers(setlistId)
      setMembers(setlistMembers)
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (open) {
      loadData()
    }
  }, [open])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Detalhes da Escala</DialogTitle>
          <DialogDescription>
            {songs.length} músicas • {members.length} integrantes
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2">Carregando dados...</span>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Seção de Músicas */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Music className="h-5 w-5" />
                <h3 className="font-medium">Músicas ({songs.length})</h3>
              </div>
              
              {songs.length === 0 ? (
                <div className="text-center py-4 border rounded-lg">
                  <p className="text-muted-foreground">Nenhum item cadastrado</p>
                </div>
              ) : (
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-16">Posição</TableHead>
                        <TableHead className="w-16">Tipo</TableHead>
                        <TableHead>Título</TableHead>
                        <TableHead>Tom</TableHead>
                        <TableHead>Detalhes</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {songs
                        .sort((a, b) => (a.position || 0) - (b.position || 0))
                        .map((item, index) => {
                          const isMedley = item.item_type === 'medley'
                          const title = isMedley ? item.medley?.name : item.song?.title
                          const number = isMedley ? 'Medley' : item.song?.number
                          const songKey = isMedley ? item.medley?.song_key : item.song?.song_key
                          const details = isMedley 
                            ? `${item.medley?.songs_count || 0} músicas` 
                            : item.song?.song_type === 'folder' ? 'Pasta' : 'Hinário'
                          
                          return (
                            <TableRow key={item.id}>
                              <TableCell className="font-medium">
                                {item.position !== undefined ? item.position + 1 : index + 1}
                              </TableCell>
                              <TableCell>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  isMedley 
                                    ? 'bg-purple-100 text-purple-800' 
                                    : 'bg-blue-100 text-blue-800'
                                }`}>
                                  {isMedley ? 'Medley' : 'Música'}
                                </span>
                              </TableCell>
                              <TableCell className="font-medium">{title || 'Desconhecido'}</TableCell>
                              <TableCell>{songKey || '-'}</TableCell>
                              <TableCell>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  isMedley 
                                    ? 'bg-yellow-100 text-yellow-800' 
                                    : item.song?.song_type === 'folder' 
                                      ? 'bg-green-100 text-green-800' 
                                      : 'bg-orange-100 text-orange-800'
                                }`}>
                                  {details}
                                </span>
                              </TableCell>
                            </TableRow>
                          )
                        })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>

            {/* Seção de Integrantes */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Users className="h-5 w-5" />
                <h3 className="font-medium">Integrantes ({members.length})</h3>
              </div>
              
              {members.length === 0 ? (
                <div className="text-center py-4 border rounded-lg">
                  <p className="text-muted-foreground">Nenhum integrante cadastrado</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {groupMembersByMemberId(members).map((integrante) => (
                    <div key={integrante.memberId} className="p-4 border rounded-lg bg-gray-50">
                      <div className="mb-2">
                        <p className="font-medium text-gray-900">{integrante.memberName}</p>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div>
                          <p className="text-xs font-medium text-gray-500 mb-1">Instrumentos</p>
                          <div className="flex flex-wrap gap-1">
                            {integrante.instrumentos?.map((instrumento: string, index: number) => (
                              <span key={index} className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full">
                                {instrumento}
                              </span>
                            ))}
                            {(!integrante.instrumentos || integrante.instrumentos.length === 0) && (
                              <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                                Sem instrumento
                              </span>
                            )}
                          </div>
                        </div>
                        
                        <div>
                          <p className="text-xs font-medium text-gray-500 mb-1">Papéis na Escala</p>
                          <div className="flex flex-wrap gap-1">
                            {integrante.papeis.map((papel: string, index: number) => (
                              <span key={index} className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded-full">
                                {papel}
                              </span>
                            ))}
                          </div>
                        </div>
                        
                        <div>
                          <p className="text-xs font-medium text-gray-500 mb-1">Função</p>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-800">{integrante.funcao}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="text-sm text-muted-foreground">
              <p>Total: {songs.length} músicas e {members.length} integrantes</p>
              <p className="text-xs mt-1">* Integrantes agrupados por nome para melhor visualização</p>
            </div>
          </div>
        )}

        <div className="flex justify-end">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
