'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { createMedley, updateMedley, type Medley, type MedleyInsert } from '@/lib/medleys'

interface MedleyFormProps {
  medley?: Medley | null
  onSuccess?: () => void
  onCancel?: () => void
}

const COMMON_KEYS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

export function MedleyForm({ medley, onSuccess, onCancel }: MedleyFormProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<MedleyInsert>({
    name: medley?.name || '',
    description: medley?.description || '',
    song_key: medley?.song_key || 'C',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Preparar dados para envio - converter string vazia para null
      const dataToSend = {
        ...formData,
        song_key: formData.song_key || null,
        description: formData.description || null,
      }

      if (medley) {
        // Editar medley existente
        await updateMedley(medley.id, dataToSend)
        toast.success('Medley atualizada com sucesso')
      } else {
        // Criar nova medley
        await createMedley(dataToSend)
        toast.success('Medley criada com sucesso')
      }
      
      onSuccess?.()
    } catch (error) {
      toast.error(`Erro ao ${medley ? 'atualizar' : 'criar'} medley`)
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field: keyof MedleyInsert, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Nome *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => handleChange('name', e.target.value)}
          placeholder="Digite o nome da medley"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Descrição</Label>
        <Textarea
          id="description"
          value={formData.description || ''}
          onChange={(e) => handleChange('description', e.target.value)}
          placeholder="Descreva a medley (opcional)"
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="song_key">Tom principal</Label>
        <Select
          value={formData.song_key || 'none'}
          onValueChange={(value) => handleChange('song_key', value === 'none' ? '' : value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Selecione o tom" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">Não especificado</SelectItem>
            {COMMON_KEYS.map((key) => (
              <SelectItem key={key} value={key}>
                {key}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">
          Tom principal da medley (pode ser ajustado para cada música individualmente)
        </p>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={loading}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? 'Salvando...' : medley ? 'Atualizar' : 'Criar'}
        </Button>
      </div>
    </form>
  )
}