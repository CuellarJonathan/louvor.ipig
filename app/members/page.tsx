'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Plus, Edit, Trash2, Loader2, Users, Check, X } from 'lucide-react'
import { toast } from 'sonner'
import { getMembers, createMember, updateMember, deleteMember, type Member, FUNCOES, PAPEIS_ESCALA } from '@/lib/members'

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [showDialog, setShowDialog] = useState(false)
  const [editingMember, setEditingMember] = useState<Member | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    instrumentos: [] as string[],
    is_active: true,
    observations: ''
  })
  const [selectedInstrumentos, setSelectedInstrumentos] = useState<string[]>([])

  const loadMembers = async () => {
    setLoading(true)
    try {
      const result = await getMembers({ activeOnly: false })
      setMembers(result)
    } catch (error: any) {
      toast.error(`Erro ao carregar integrantes: ${error.message}`)
      console.error('Erro detalhado:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadMembers()
  }, [])

  const handleOpenDialog = (member?: Member) => {
    if (member) {
      setEditingMember(member)
      setFormData({
        name: member.name,
        email: member.email || '',
        phone: member.phone || '',
        instrumentos: member.instrumentos || [],
        is_active: member.is_active,
        observations: member.observations || ''
      })
      setSelectedInstrumentos(member.instrumentos || [])
    } else {
      setEditingMember(null)
      setFormData({
        name: '',
        email: '',
        phone: '',
        instrumentos: [],
        is_active: true,
        observations: ''
      })
      setSelectedInstrumentos([])
    }
    setShowDialog(true)
  }

  const handleCloseDialog = () => {
    setShowDialog(false)
    setEditingMember(null)
    setFormData({
      name: '',
      email: '',
      phone: '',
      instrumentos: [],
      is_active: true,
      observations: ''
    })
    setSelectedInstrumentos([])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name.trim()) {
      toast.error('O nome é obrigatório')
      return
    }

    setSaving(true)
    try {
      const memberData = {
        ...formData,
        instrumentos: selectedInstrumentos
      }

      if (editingMember) {
        await updateMember(editingMember.id, memberData)
        toast.success('Integrante atualizado com sucesso!')
      } else {
        await createMember(memberData)
        toast.success('Integrante criado com sucesso!')
      }
      
      handleCloseDialog()
      loadMembers()
    } catch (error: any) {
      toast.error(`Erro ao salvar integrante: ${error.message}`)
      console.error(error)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este integrante?')) return
    
    try {
      await deleteMember(id)
      toast.success('Integrante excluído com sucesso')
      loadMembers()
    } catch (error: any) {
      toast.error(`Erro ao excluir integrante: ${error.message}`)
      console.error(error)
    }
  }

  const handleToggleActive = async (member: Member) => {
    try {
      await updateMember(member.id, { is_active: !member.is_active })
      toast.success(`Integrante ${!member.is_active ? 'ativado' : 'desativado'} com sucesso`)
      loadMembers()
    } catch (error: any) {
      toast.error(`Erro ao alterar status: ${error.message}`)
      console.error(error)
    }
  }

  const handleToggleInstrumento = (instrumento: string) => {
    if (selectedInstrumentos.includes(instrumento)) {
      setSelectedInstrumentos(selectedInstrumentos.filter(i => i !== instrumento))
    } else {
      setSelectedInstrumentos([...selectedInstrumentos, instrumento])
    }
  }

  const filteredMembers = members.filter(member =>
    member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    member.instrumentos?.some(instrumento => 
      instrumento.toLowerCase().includes(searchQuery.toLowerCase())
    )
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Integrantes</h1>
          <p className="text-muted-foreground">
            Gerencie os integrantes da equipe do ministério de louvor
          </p>
        </div>
        <Button onClick={() => handleOpenDialog()}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Integrante
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Integrantes</CardTitle>
          <CardDescription>
            Total: {members.length} integrantes cadastrados
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6">
            <Input
              type="text"
              placeholder="Buscar por nome, instrumento ou função..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="max-w-md"
            />
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2">Carregando integrantes...</span>
            </div>
          ) : filteredMembers.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">Nenhum integrante encontrado</h3>
              <p className="text-muted-foreground mt-2">
                {searchQuery ? 'Nenhum resultado para sua busca' : 'Crie seu primeiro integrante para começar'}
              </p>
              {!searchQuery && (
                <div className="mt-4">
                  <Button onClick={() => handleOpenDialog()}>
                    Criar Primeiro Integrante
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Instrumentos</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Observações</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMembers.map((member) => (
                  <TableRow key={member.id}>
                      <TableCell className="font-medium">
                        {member.name}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {member.instrumentos?.map((instrumento, index) => (
                            <span key={index} className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full">
                              {instrumento}
                            </span>
                          ))}
                          {(!member.instrumentos || member.instrumentos.length === 0) && (
                            <span className="text-xs text-muted-foreground">Sem instrumento</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleActive(member)}
                          className={`h-8 px-3 ${member.is_active ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}
                        >
                          {member.is_active ? (
                            <>
                              <Check className="h-3 w-3 mr-1" />
                              Ativo
                            </>
                          ) : (
                            <>
                              <X className="h-3 w-3 mr-1" />
                              Inativo
                            </>
                          )}
                        </Button>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-muted-foreground">
                          {member.observations || '-'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            size="icon"
                            className="h-8 w-8 text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                            onClick={() => handleOpenDialog(member)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="icon"
                            className="h-8 w-8 text-red-600 hover:text-red-800 hover:bg-red-50"
                            onClick={() => handleDelete(member.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal para criar/editar integrante */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingMember ? 'Editar Integrante' : 'Novo Integrante'}
            </DialogTitle>
            <DialogDescription>
              {editingMember ? 'Atualize os dados do integrante' : 'Preencha os dados do novo integrante'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit}>
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Nome *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Digite o nome completo"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Status</Label>
                <div className="flex gap-4">
                  <Button
                    type="button"
                    variant={formData.is_active ? "default" : "outline"}
                    onClick={() => setFormData({ ...formData, is_active: true })}
                    className="flex-1"
                  >
                    <Check className="h-4 w-4 mr-2" />
                    Ativo
                  </Button>
                  <Button
                    type="button"
                    variant={!formData.is_active ? "default" : "outline"}
                    onClick={() => setFormData({ ...formData, is_active: false })}
                    className="flex-1"
                  >
                    <X className="h-4 w-4 mr-2" />
                    Inativo
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Instrumentos</Label>
                <div className="flex flex-wrap gap-2">
                  {PAPEIS_ESCALA.map((papel) => (
                    <Button
                      key={papel.value}
                      type="button"
                      variant={selectedInstrumentos.includes(papel.value) ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleToggleInstrumento(papel.value)}
                    >
                      {papel.label}
                    </Button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  Selecione os instrumentos que o integrante toca
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="observations">Observações</Label>
                <Input
                  id="observations"
                  value={formData.observations}
                  onChange={(e) => setFormData({ ...formData, observations: e.target.value })}
                  placeholder="Observações sobre o integrante (opcional)"
                />
              </div>
            </div>

            <div className="flex justify-end gap-4 mt-8">
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseDialog}
                disabled={saving}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Salvando...
                  </>
                ) : editingMember ? (
                  'Salvar Alterações'
                ) : (
                  'Criar Integrante'
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}