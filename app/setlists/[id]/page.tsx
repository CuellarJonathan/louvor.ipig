'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ArrowLeft, Music, Plus, Trash2, Loader2, Users, Save, ListMusic } from 'lucide-react'
import Link from 'next/link'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { toast } from 'sonner'
import { getSetlistById, deleteSetlist, addSongToSetlist, addMedleyToSetlist, removeSongFromSetlist } from '@/lib/setlists'
import { getSongs, type Song } from '@/lib/songs'
import { getAllMedleysSimplified, type SimplifiedMedley } from '@/lib/medleys'
import { getMembers, getSetlistMembers, addMemberToSetlist, removeMemberFromSetlist, updateSetlistMemberPapel, updateSetlistMemberFuncao, updateMember, type Member, PAPEIS_ESCALA, FUNCOES } from '@/lib/members'
import { SetlistForm } from '@/components/setlist-form'

export default function EditSetlistPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const [setlist, setSetlist] = useState<any>(null)
  const [songs, setSongs] = useState<Song[]>([])
  const [availableSongs, setAvailableSongs] = useState<Song[]>([])
  const [availableMedleys, setAvailableMedleys] = useState<SimplifiedMedley[]>([])
  const [availableMembers, setAvailableMembers] = useState<Member[]>([])
  const [setlistMembers, setSetlistMembers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [itemType, setItemType] = useState<'song' | 'medley'>('song')
  const [searchQuery, setSearchQuery] = useState('')
  const [filteredSongs, setFilteredSongs] = useState<Song[]>([])
  const [filteredMedleys, setFilteredMedleys] = useState<SimplifiedMedley[]>([])
  const [showSongDropdown, setShowSongDropdown] = useState(false)
  const [showMedleyDropdown, setShowMedleyDropdown] = useState(false)

  // Estado para novo integrante
  const [novoIntegrante, setNovoIntegrante] = useState({
    memberId: '',
    papel: 'Teclado',
    funcao: 'Integrante',
    outroInstrumento: ''
  })

  // Estado para edição de integrantes existentes
  const [editandoIntegrantes, setEditandoIntegrantes] = useState<any[]>([])

  useEffect(() => {
    if (id) {
      loadSetlist()
      loadAvailableSongs()
      loadAvailableMedleys()
      loadAvailableMembers()
      loadSetlistMembers()
    }
  }, [id])

  const loadSetlist = async () => {
    setLoading(true)
    try {
      const data = await getSetlistById(id)
      setSetlist(data)
      
      // Extrair músicas da escala
      const setlistSongs = data.setlist_items?.map((item: any) => item.songs) || []
      setSongs(setlistSongs)
    } catch (error: any) {
      toast.error(`Erro ao carregar escala: ${error.message}`)
      console.error('Erro detalhado:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadAvailableSongs = async () => {
    try {
      const result = await getSongs({ page: 1, pageSize: 100 })
      setAvailableSongs(result.songs)
    } catch (error) {
      console.error('Erro ao carregar músicas:', error)
    }
  }

  const loadAvailableMedleys = async () => {
    try {
      const medleys = await getAllMedleysSimplified()
      setAvailableMedleys(medleys)
    } catch (error) {
      console.error('Erro ao carregar medleys:', error)
    }
  }

  const loadAvailableMembers = async () => {
    try {
      const members = await getMembers({ activeOnly: true })
      setAvailableMembers(members)
    } catch (error) {
      console.error('Erro ao carregar integrantes:', error)
    }
  }

  const loadSetlistMembers = async () => {
    try {
      const members = await getSetlistMembers(id)
      setSetlistMembers(members)
      
      // Agrupar integrantes por membro para edição
      const groupedMembers = groupMembersByMemberId(members)
      setEditandoIntegrantes(groupedMembers)
    } catch (error) {
      console.error('Erro ao carregar integrantes da escala:', error)
    }
  }

  // Função para agrupar integrantes por member_id
  const groupMembersByMemberId = (members: any[]) => {
    const grouped: any = {}
    
    members.forEach((member) => {
      const memberId = member.member_id
      if (!grouped[memberId]) {
        grouped[memberId] = {
          id: member.id,
          memberId: memberId,
          memberName: member.members?.name || 'Integrante não encontrado',
          instrumentos: member.members?.instrumentos || [],
          funcao: member.funcao || 'Integrante', // CORRIGIDO: usar member.funcao (da tabela setlist_members)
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
        // Atualizar função (usa a última encontrada)
        grouped[memberId].funcao = member.funcao || 'Integrante'
      }
    })
    
    return Object.values(grouped)
  }

  // Funções de filtro
  const filterSongs = (query: string) => {
    const lowerQuery = query.toLowerCase()
    if (!query.trim()) {
      // Mostrar todas as músicas quando a query estiver vazia
      setFilteredSongs(availableSongs)
      return
    }
    
    const filtered = availableSongs.filter(song => 
      song.title.toLowerCase().includes(lowerQuery) ||
      song.number.toString().includes(lowerQuery) ||
      (song.song_key && song.song_key.toLowerCase().includes(lowerQuery))
    )
    setFilteredSongs(filtered)
  }

  const filterMedleys = (query: string) => {
    const lowerQuery = query.toLowerCase()
    if (!query.trim()) {
      // Mostrar todas as medleys quando a query estiver vazia
      setFilteredMedleys(availableMedleys)
      return
    }
    
    const filtered = availableMedleys.filter(medley => 
      medley.name.toLowerCase().includes(lowerQuery)
    )
    setFilteredMedleys(filtered)
  }

  const handleSongSearch = (query: string) => {
    setSearchQuery(query)
    filterSongs(query)
    setShowSongDropdown(true) // Sempre mostrar dropdown quando há foco
  }

  const handleMedleySearch = (query: string) => {
    setSearchQuery(query)
    filterMedleys(query)
    setShowMedleyDropdown(true) // Sempre mostrar dropdown quando há foco
  }

  const handleSongFocus = () => {
    setShowSongDropdown(true)
    // Se não há query, mostrar todas as músicas
    if (!searchQuery.trim()) {
      setFilteredSongs(availableSongs)
    }
  }

  const handleSongBlur = () => {
    // Pequeno delay para permitir clique nos itens do dropdown
    setTimeout(() => {
      setShowSongDropdown(false)
    }, 200)
  }

  const handleMedleyFocus = () => {
    setShowMedleyDropdown(true)
    // Se não há query, mostrar todas as medleys
    if (!searchQuery.trim()) {
      setFilteredMedleys(availableMedleys)
    }
  }

  const handleMedleyBlur = () => {
    // Pequeno delay para permitir clique nos itens do dropdown
    setTimeout(() => {
      setShowMedleyDropdown(false)
    }, 200)
  }

  const handleSelectSong = async (song: Song) => {
    try {
      // Encontrar a posição mais alta atual
      const currentPosition = songs.length
      await addSongToSetlist(id, song.id, currentPosition)
      toast.success('Música adicionada à escala')
      loadSetlist()
      setSearchQuery('')
      setFilteredSongs([])
      setShowSongDropdown(false)
    } catch (error: any) {
      toast.error(`Erro ao adicionar música: ${error.message}`)
      console.error(error)
    }
  }

  const handleSelectMedley = async (medley: SimplifiedMedley) => {
    try {
      // Encontrar a posição mais alta atual
      const currentPosition = songs.length
      await addMedleyToSetlist(id, medley.id, currentPosition)
      toast.success('Medley adicionada à escala')
      loadSetlist()
      setSearchQuery('')
      setFilteredMedleys([])
      setShowMedleyDropdown(false)
    } catch (error: any) {
      toast.error(`Erro ao adicionar medley: ${error.message}`)
      console.error(error)
    }
  }

  const handleDeleteSetlist = async () => {
    if (!confirm('Tem certeza que deseja excluir esta escala?')) return
    
    try {
      await deleteSetlist(id)
      toast.success('Escala excluída com sucesso')
      router.push('/setlists')
    } catch (error: any) {
      toast.error(`Erro ao excluir escala: ${error.message}`)
      console.error(error)
    }
  }


  const handleRemoveSong = async (setlistItemId: string) => {
    if (!confirm('Remover esta música da escala?')) return
    
    try {
      await removeSongFromSetlist(setlistItemId)
      toast.success('Música removida da escala')
      loadSetlist()
    } catch (error: any) {
      toast.error(`Erro ao remover música: ${error.message}`)
      console.error(error)
    }
  }

  const handleAddMember = async () => {
    const { memberId, papel, outroInstrumento } = novoIntegrante
    
    if (!memberId) {
      toast.error('Selecione um integrante')
      return
    }
    
    // Se for "Outro" e tiver texto customizado, usar o texto
    const papelFinal = papel === 'Outro' && outroInstrumento ? outroInstrumento : papel
    
    try {
      await addMemberToSetlist(id, memberId, papelFinal, novoIntegrante.funcao)
      toast.success('Integrante adicionado à escala')
      loadSetlistMembers()
      
      // Resetar o formulário
      setNovoIntegrante({
        memberId: '',
        papel: 'Teclado',
        funcao: 'Integrante',
        outroInstrumento: ''
      })
    } catch (error: any) {
      toast.error(`Erro ao adicionar integrante: ${error.message}`)
      console.error(error)
    }
  }

  const handleRemoveMember = async (setlistMemberId: string) => {
    if (!confirm('Remover este integrante da escala?')) return
    
    try {
      await removeMemberFromSetlist(setlistMemberId)
      toast.success('Integrante removido da escala')
      loadSetlistMembers()
    } catch (error: any) {
      toast.error(`Erro ao remover integrante: ${error.message}`)
      console.error(error)
    }
  }

  const handleUpdateIntegrantes = async () => {
    setSaving(true)
    try {
      console.log('🔄 handleUpdateIntegrantes chamado');
      console.log('📋 editandoIntegrantes:', editandoIntegrantes);
      console.log('📋 setlistMembers:', setlistMembers);
      
      // Atualizar papéis e funções dos integrantes
      for (const integrante of editandoIntegrantes) {
        console.log(`🔍 Processando integrante: ${integrante.memberName}, ID: ${integrante.id}`);
        
        const setlistMember = setlistMembers.find(m => m.id === integrante.id)
        console.log(`📋 setlistMember encontrado:`, setlistMember);
        
        if (setlistMember) {
          // Atualizar papel se mudou
          if (setlistMember.papel !== integrante.papel) {
            console.log(`🔄 Atualizando papel: ${setlistMember.papel} -> ${integrante.papel}`);
            await updateSetlistMemberPapel(integrante.id, integrante.papel)
            console.log(`✅ Papel atualizado`);
          }
          // Atualizar função se mudou (na tabela setlist_members)
          if (setlistMember.funcao !== integrante.funcao) {
            console.log(`🔄 Atualizando função: ${setlistMember.funcao} -> ${integrante.funcao}`);
            await updateSetlistMemberFuncao(integrante.id, integrante.funcao)
            console.log(`✅ Função atualizada`);
          }
        } else {
          console.log(`❌ setlistMember não encontrado para ID: ${integrante.id}`);
        }
      }
      
      console.log('✅ Todas as atualizações concluídas');
      toast.success('Alterações salvas com sucesso!')
      loadSetlistMembers()
    } catch (error: any) {
      console.error('❌ Erro em handleUpdateIntegrantes:', error);
      console.error('❌ Mensagem:', error.message);
      console.error('❌ Stack:', error.stack);
      toast.error(`Erro ao salvar alterações: ${error.message}`)
    } finally {
      setSaving(false)
    }
  }

  const handleUpdateIntegrantePapel = (setlistMemberId: string, papel: string) => {
    setEditandoIntegrantes(editandoIntegrantes.map(item => 
      item.id === setlistMemberId ? { ...item, papel } : item
    ))
  }

  const handleUpdateIntegranteFuncao = (setlistMemberId: string, funcao: string) => {
    setEditandoIntegrantes(editandoIntegrantes.map(item => 
      item.id === setlistMemberId ? { ...item, funcao } : item
    ))
  }

  const handleNovoIntegranteChange = (field: string, value: any) => {
    setNovoIntegrante(prev => ({ ...prev, [field]: value }))
    
    // Se mudar o papel para algo diferente de "Outro", limpar o campo de outro instrumento
    if (field === 'papel' && value !== 'Outro') {
      setNovoIntegrante(prev => ({ ...prev, outroInstrumento: '' }))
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

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Carregando escala...</span>
      </div>
    )
  }

  if (!setlist) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/setlists">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Escala não encontrada</h1>
            <p className="text-muted-foreground">
              A escala solicitada não existe ou foi removida
            </p>
          </div>
        </div>
        <Link href="/setlists">
          <Button>Voltar para Escalas</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/setlists">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Editar Escala</h1>
            <p className="text-muted-foreground">
              {formatDate(setlist.service_date)} • {getPeriodLabel(setlist.period)}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="destructive"
            onClick={handleDeleteSetlist}
          >
            Excluir Escala
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Detalhes da Escala</CardTitle>
            <CardDescription>
              Atualize os detalhes do culto
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SetlistForm
              setlist={setlist}
              onSuccess={() => {
                toast.success('Escala atualizada com sucesso!')
                loadSetlist()
              }}
              onCancel={() => router.push('/setlists')}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Músicas da Escala</CardTitle>
            <CardDescription>
              {songs.length} músicas nesta escala
            </CardDescription>
          </CardHeader>
          <CardContent>
            {setlist.setlist_items?.length === 0 ? (
              <div className="text-center py-8">
                <Music className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium">Nenhum item na escala</h3>
                <p className="text-muted-foreground mt-2">
                  Adicione músicas ou medleys para criar o repertório do culto
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Título</TableHead>
                    <TableHead>Tom</TableHead>
                    <TableHead>Detalhes</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {setlist.setlist_items?.map((item: any, index: number) => {
                    const isMedley = item.item_type === 'medley'
                    const title = isMedley ? item.medleys?.name : item.songs?.title
                    const number = isMedley ? 'Medley' : item.songs?.number
                    const songKey = isMedley ? item.medleys?.song_key : item.songs?.song_key
                    const details = isMedley 
                      ? `${item.medleys?.songs_count || 0} músicas` 
                      : item.songs?.song_type === 'folder' ? 'Pasta' : 'Hinário'
                    
                    return (
                      <TableRow key={item.id}>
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
                              : item.songs?.song_type === 'folder' 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-orange-100 text-orange-800'
                          }`}>
                            {details}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleRemoveSong(item.id)}
                          >
                            <Trash2 className="h-3 w-3 mr-1" />
                            Remover
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            )}

            <div className="mt-6 space-y-4">
              <h4 className="font-medium">Adicionar Item à Escala</h4>
              
              <div className="flex gap-2 mb-3">
                <Button
                  variant={itemType === 'song' ? 'default' : 'outline'}
                  onClick={() => setItemType('song')}
                  className="flex-1"
                >
                  <Music className="h-4 w-4 mr-2" />
                  Música
                </Button>
                <Button
                  variant={itemType === 'medley' ? 'default' : 'outline'}
                  onClick={() => setItemType('medley')}
                  className="flex-1"
                >
                  <ListMusic className="h-4 w-4 mr-2" />
                  Medley
                </Button>
              </div>

              {itemType === 'song' ? (
                <div className="space-y-3">
                  <div className="relative">
                    <Input
                      type="text"
                      placeholder="Digite para buscar músicas..."
                      value={searchQuery}
                      onChange={(e) => handleSongSearch(e.target.value)}
                      onFocus={handleSongFocus}
                      onBlur={handleSongBlur}
                      className="w-full"
                    />
                    {showSongDropdown && filteredSongs.length > 0 && (
                      <div className="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg max-h-60 overflow-y-auto">
                        {filteredSongs.map((song) => (
                          <div
                            key={song.id}
                            className="px-3 py-2 hover:bg-gray-100 cursor-pointer border-b last:border-b-0"
                            onClick={() => handleSelectSong(song)}
                          >
                            <div className="font-medium">{song.number}: {song.title}</div>
                            <div className="text-sm text-gray-600">
                              {song.song_key || 'Sem tom definido'} • {song.song_type === 'folder' ? 'Pasta' : 'Hinário'}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Digite o nome, número ou tom da música para buscar
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="relative">
                    <Input
                      type="text"
                      placeholder="Digite para buscar medleys..."
                      value={searchQuery}
                      onChange={(e) => handleMedleySearch(e.target.value)}
                      onFocus={handleMedleyFocus}
                      onBlur={handleMedleyBlur}
                      className="w-full"
                    />
                    {showMedleyDropdown && filteredMedleys.length > 0 && (
                      <div className="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg max-h-60 overflow-y-auto">
                        {filteredMedleys.map((medley) => (
                          <div
                            key={medley.id}
                            className="px-3 py-2 hover:bg-gray-100 cursor-pointer border-b last:border-b-0"
                            onClick={() => handleSelectMedley(medley)}
                          >
                            <div className="font-medium">{medley.name}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Digite o nome da medley para buscar
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Integrantes Escalados</CardTitle>
            <CardDescription>
              {setlistMembers.length} integrantes nesta escala
            </CardDescription>
          </CardHeader>
          <CardContent>
            {editandoIntegrantes.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium">Nenhum integrante na escala</h3>
                <p className="text-muted-foreground mt-2">
                  Adicione integrantes para formar a equipe do culto
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  {editandoIntegrantes.map((integrante) => (
                    <div key={integrante.memberId} className="flex items-center justify-between p-4 border rounded-lg bg-gray-50">
                      <div className="flex-1">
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
                              <Select
                                value={integrante.funcao}
                                onValueChange={(value) => handleUpdateIntegranteFuncao(integrante.id, value)}
                              >
                                <SelectTrigger className="h-8 text-sm w-full">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {FUNCOES.map((funcao) => (
                                    <SelectItem key={funcao.value} value={funcao.value}>
                                      {funcao.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="ml-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => integrante.setlistMemberIds.forEach((id: string) => handleRemoveMember(id))}
                          title="Remover todos os papéis deste integrante"
                          className="text-red-600 border-red-200 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-4">
                  <Button
                    onClick={handleUpdateIntegrantes}
                    disabled={saving}
                    className="w-full"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Salvando...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Salvar Alterações dos Integrantes
                      </>
                    )}
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2 text-center">
                    Altere as funções acima e clique para salvar
                  </p>
                </div>
              </div>
            )}

            <div className="mt-6 space-y-4">
              <h4 className="font-medium">Adicionar Integrante</h4>
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="novo-member-select">Integrante</Label>
                  <Select
                    value={novoIntegrante.memberId}
                    onValueChange={(value) => handleNovoIntegranteChange('memberId', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um integrante..." />
                    </SelectTrigger>
                    <SelectContent>
                      {availableMembers.map((member) => (
                        <SelectItem key={member.id} value={member.id}>
                          {member.name} ({member.instrumentos?.join(', ') || 'Sem instrumento'})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label htmlFor="novo-funcao-select">Função</Label>
                      <Select
                        value={novoIntegrante.funcao}
                        onValueChange={(value) => handleNovoIntegranteChange('funcao', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {FUNCOES.map((funcao) => (
                            <SelectItem key={funcao.value} value={funcao.value}>
                              {funcao.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="novo-papel-select">Papel/Instrumento</Label>
                      <Select
                        value={novoIntegrante.papel}
                        onValueChange={(value) => handleNovoIntegranteChange('papel', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {PAPEIS_ESCALA.map((papel) => (
                            <SelectItem key={papel.value} value={papel.value}>
                              {papel.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {novoIntegrante.papel === 'Outro' && (
                    <div className="space-y-2">
                      <Label htmlFor="novo-outro-instrumento">Especificar instrumento</Label>
                      <Input
                        id="novo-outro-instrumento"
                        value={novoIntegrante.outroInstrumento}
                        onChange={(e) => handleNovoIntegranteChange('outroInstrumento', e.target.value)}
                        placeholder="Digite o nome do instrumento"
                      />
                    </div>
                  )}

                <div className="pt-2">
                  <Button
                    onClick={handleAddMember}
                    className="w-full"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Adicionar Integrante
                  </Button>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Adicione novos integrantes à escala
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-between">
        <Link href="/setlists">
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar para Escalas
          </Button>
        </Link>
        <div className="text-sm text-muted-foreground">
          Salve as alterações antes de sair
        </div>
      </div>
    </div>
  )
}
