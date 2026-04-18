'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ArrowLeft, Music, Plus, Trash2, Loader2, Users, ListMusic } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { createSetlist, addSongToSetlist, addMedleyToSetlist } from '@/lib/setlists'
import { getSongs, type Song } from '@/lib/songs'
import { getMembers, addMemberToSetlist, type Member, PAPEIS_ESCALA, FUNCOES } from '@/lib/members'
import { getMedleys, type Medley } from '@/lib/medleys'

export default function NewSetlistPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [availableSongs, setAvailableSongs] = useState<Song[]>([])
  const [availableMedleys, setAvailableMedleys] = useState<Medley[]>([])
  const [selectedSongs, setSelectedSongs] = useState<Song[]>([])
  const [selectedMedleys, setSelectedMedleys] = useState<Medley[]>([])
  const [availableMembers, setAvailableMembers] = useState<Member[]>([])
  const [selectedMembers, setSelectedMembers] = useState<{ id: string; member: Member; papel: string; funcao: string }[]>([])
  const [formData, setFormData] = useState({
    service_date: new Date().toISOString().split('T')[0],
    period: 'morning' as 'morning' | 'evening' | 'other',
    observations: '',
  })
  const [itemType, setItemType] = useState<'song' | 'medley'>('song')
  const [searchQuery, setSearchQuery] = useState('')
  const [filteredSongs, setFilteredSongs] = useState<Song[]>([])
  const [filteredMedleys, setFilteredMedleys] = useState<Medley[]>([])
  const [showSongDropdown, setShowSongDropdown] = useState(false)
  const [showMedleyDropdown, setShowMedleyDropdown] = useState(false)
  const [selectedSongId, setSelectedSongId] = useState('')
  const [selectedMedleyId, setSelectedMedleyId] = useState('')

  // Estado para novo integrante
  const [novoIntegrante, setNovoIntegrante] = useState({
    memberId: '',
    papel: 'Teclado',
    funcao: 'Integrante',
    outroInstrumento: ''
  })

  useEffect(() => {
    loadAvailableSongs()
    loadAvailableMedleys()
    loadAvailableMembers()
  }, [])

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
      const result = await getMedleys({ page: 1, pageSize: 100 })
      setAvailableMedleys(result.medleys)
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
      medley.name.toLowerCase().includes(lowerQuery) ||
      (medley.description && medley.description.toLowerCase().includes(lowerQuery)) ||
      (medley.song_key && medley.song_key.toLowerCase().includes(lowerQuery))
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

  const handleSelectSong = (song: Song) => {
    if (!selectedSongs.find(s => s.id === song.id)) {
      setSelectedSongs([...selectedSongs, song])
    }
    setSearchQuery('')
    setFilteredSongs([])
    setShowSongDropdown(false)
    setSelectedSongId(song.id)
  }

  const handleSelectMedley = (medley: Medley) => {
    if (!selectedMedleys.find(m => m.id === medley.id)) {
      setSelectedMedleys([...selectedMedleys, medley])
    }
    setSearchQuery('')
    setFilteredMedleys([])
    setShowMedleyDropdown(false)
    setSelectedMedleyId(medley.id)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Criar a escala
      const setlist = await createSetlist({
        ...formData,
        created_by: '00000000-0000-0000-0000-000000000000',
      })

      // Adicionar músicas selecionadas
      for (let i = 0; i < selectedSongs.length; i++) {
        await addSongToSetlist(setlist.id, selectedSongs[i].id, i)
      }

      // Adicionar medleys selecionadas
      for (let i = 0; i < selectedMedleys.length; i++) {
        await addMedleyToSetlist(setlist.id, selectedMedleys[i].id, selectedSongs.length + i)
      }

      // Adicionar integrantes selecionados
      for (const item of selectedMembers) {
        await addMemberToSetlist(setlist.id, item.member.id, item.papel, item.funcao)
      }

      toast.success('Escala criada com sucesso!')
      router.push('/setlists')
      router.refresh()
    } catch (error: any) {
      console.error('Erro ao criar escala:', error)
      toast.error(`Erro ao criar escala: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveSong = (songId: string) => {
    setSelectedSongs(selectedSongs.filter(s => s.id !== songId))
  }

  const handleRemoveMedley = (medleyId: string) => {
    setSelectedMedleys(selectedMedleys.filter(m => m.id !== medleyId))
  }

  const handleAddMember = () => {
    const { memberId, papel, funcao, outroInstrumento } = novoIntegrante
    
    console.log('🔍 handleAddMember chamado:', { memberId, papel, funcao, outroInstrumento });
    console.log('📋 availableMembers:', availableMembers.length);
    
    if (!memberId) {
      console.log('❌ memberId está vazio ou undefined');
      toast.error('Selecione um integrante')
      return
    }
    
    const member = availableMembers.find(m => m.id === memberId)
    if (!member) {
      console.log('❌ Integrante não encontrado com ID:', memberId);
      toast.error('Integrante não encontrado')
      return
    }
    
    console.log('✅ Integrante encontrado:', member.name);
    
    // Se for "Outro" e tiver texto customizado, usar o texto
    const papelFinal = papel === 'Outro' && outroInstrumento ? outroInstrumento : papel
    
    // Gerar um ID único para esta entrada (mesmo integrante pode ter múltiplos papéis)
    const entryId = `${memberId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    
    setSelectedMembers([...selectedMembers, { 
      id: entryId,
      member, 
      papel: papelFinal, 
      funcao 
    }])
    
    console.log('✅ Integrante adicionado à lista. Total agora:', selectedMembers.length + 1);
    
    // Resetar o formulário
    setNovoIntegrante({
      memberId: '',
      papel: 'Teclado',
      funcao: 'Integrante',
      outroInstrumento: ''
    })
  }

  const handleRemoveMember = (entryId: string) => {
    setSelectedMembers(selectedMembers.filter(m => m.id !== entryId))
  }

  // Interface para integrante agrupado
  interface GroupedMember {
    id: string
    memberId: string
    memberName: string
    instrumentos: string[]
    funcao: string
    papeis: string[]
    entryIds: string[]
  }

  // Função para agrupar integrantes por member_id
  const groupMembersByMemberId = (members: any[]): GroupedMember[] => {
    const grouped: Record<string, GroupedMember> = {}
    
    members.forEach((member) => {
      const memberId = member.member.id
      if (!grouped[memberId]) {
        grouped[memberId] = {
          id: member.id,
          memberId: memberId,
          memberName: member.member.name,
          instrumentos: member.member.instrumentos || [],
          funcao: member.funcao, // Esta é a função específica da escala
          papeis: [member.papel],
          entryIds: [member.id]
        }
      } else {
        // Adicionar papel à lista de papeis
        if (!grouped[memberId].papeis.includes(member.papel)) {
          grouped[memberId].papeis.push(member.papel)
        }
        // Adicionar ID à lista de IDs
        grouped[memberId].entryIds.push(member.id)
        // Atualizar função (usa a última adicionada)
        grouped[memberId].funcao = member.funcao
      }
    })
    
    return Object.values(grouped)
  }

  const handleUpdateMemberFuncao = (memberId: string, funcao: string) => {
    setSelectedMembers(selectedMembers.map(item => 
      item.member.id === memberId ? { ...item, funcao } : item
    ))
  }

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleNovoIntegranteChange = (field: string, value: any) => {
    setNovoIntegrante(prev => ({ ...prev, [field]: value }))
    
    // Se mudar o papel para algo diferente de "Outro", limpar o campo de outro instrumento
    if (field === 'papel' && value !== 'Outro') {
      setNovoIntegrante(prev => ({ ...prev, outroInstrumento: '' }))
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/setlists">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Nova Escala</h1>
          <p className="text-muted-foreground">
            Crie uma nova escala de culto
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Detalhes da Escala</CardTitle>
              <CardDescription>
                Preencha os detalhes do culto
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="service_date">Data do Culto</Label>
                  <Input
                    id="service_date"
                    type="date"
                    value={formData.service_date}
                    onChange={(e) => handleChange('service_date', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="period">Período</Label>
                  <Select
                    value={formData.period}
                    onValueChange={(value: 'morning' | 'evening' | 'other') => handleChange('period', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o período" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="morning">Manhã</SelectItem>
                      <SelectItem value="evening">Noite</SelectItem>
                      <SelectItem value="other">Outro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="observations">Observações</Label>
                <Input
                  id="observations"
                  value={formData.observations}
                  onChange={(e) => handleChange('observations', e.target.value)}
                  placeholder="Observações sobre o culto (opcional)"
                />
                <p className="text-xs text-muted-foreground">
                  Informações adicionais sobre o culto, como tema, pregador, etc.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Itens da Escala</CardTitle>
              <CardDescription>
                {selectedSongs.length + selectedMedleys.length} itens selecionados
              </CardDescription>
            </CardHeader>
            <CardContent>
              {selectedSongs.length === 0 && selectedMedleys.length === 0 ? (
                <div className="text-center py-8">
                  <Music className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium">Nenhum item selecionado</h3>
                  <p className="text-muted-foreground mt-2">
                    Adicione músicas ou medleys para criar o repertório do culto
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {selectedSongs.map((song, index) => (
                    <div key={song.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">
                          {index + 1}. {song.number}: {song.title}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {song.song_key || 'Sem tom definido'} • {song.song_type === 'folder' ? 'Pasta' : 'Hinário'}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleRemoveSong(song.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                  
                  {selectedMedleys.map((medley, index) => (
                    <div key={medley.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">
                          {selectedSongs.length + index + 1}. {medley.name}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs px-2 py-1 bg-purple-100 text-purple-800 rounded-full">
                            Medley
                          </span>
                          <span className="text-sm text-muted-foreground">
                            {medley.song_key || 'Sem tom definido'} • {medley.songs_count || 0} músicas
                          </span>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleRemoveMedley(medley.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-6 space-y-4">
                <h4 className="font-medium">Adicionar Item à Escala</h4>
                
                <div className="flex gap-2 mb-3">
                  <Button
                    type="button"
                    variant={itemType === 'song' ? 'default' : 'outline'}
                    onClick={() => setItemType('song')}
                    className="flex-1"
                  >
                    <Music className="h-4 w-4 mr-2" />
                    Música
                  </Button>
                  <Button
                    type="button"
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
                              <div className="text-sm text-gray-600">
                                {medley.song_key || 'Sem tom definido'} • {medley.songs_count || 0} músicas
                              </div>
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
                {selectedMembers.length} integrantes selecionados
              </CardDescription>
            </CardHeader>
            <CardContent>
              {selectedMembers.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium">Nenhum integrante selecionado</h3>
                  <p className="text-muted-foreground mt-2">
                    Adicione integrantes para formar a equipe do culto
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {groupMembersByMemberId(selectedMembers).map((integrante) => (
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
                                onValueChange={(value) => handleUpdateMemberFuncao(integrante.memberId, value)}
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
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => integrante.entryIds.forEach((id: string) => handleRemoveMember(id))}
                          title="Remover todos os papéis deste integrante"
                          className="text-red-600 border-red-200 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-6 space-y-4">
                <h4 className="font-medium">Adicionar Integrante</h4>
                <div className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label htmlFor="member-select">Integrante</Label>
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

                    <div className="space-y-2">
                      <Label htmlFor="funcao-select">Função</Label>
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
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="papel-select">Papel/Instrumento</Label>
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

                  {novoIntegrante.papel === 'Outro' && (
                    <div className="space-y-2">
                      <Label htmlFor="outro-instrumento">Especificar instrumento</Label>
                      <Input
                        id="outro-instrumento"
                        value={novoIntegrante.outroInstrumento}
                        onChange={(e) => handleNovoIntegranteChange('outroInstrumento', e.target.value)}
                        placeholder="Digite o nome do instrumento"
                      />
                    </div>
                  )}

                  <div className="pt-2">
                    <Button
                      type="button"
                      onClick={handleAddMember}
                      className="w-full"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Adicionar Integrante
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  Adicione integrantes para formar a equipe do culto
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end gap-4 mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push('/setlists')}
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Criando...
              </>
            ) : (
              'Criar Escala'
            )}
          </Button>
        </div>
      </form>

      <div className="flex justify-between">
        <Link href="/setlists">
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar para Escalas
          </Button>
        </Link>
        <div className="text-sm text-muted-foreground">
          Após criar a escala, você poderá adicionar músicas
        </div>
      </div>
    </div>
  )
}
