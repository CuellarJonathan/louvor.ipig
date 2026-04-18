'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { createSetlist, updateSetlist, type Setlist, type SetlistInsert } from '@/lib/setlists'

interface SetlistFormProps {
  setlist?: Setlist
  onSuccess: () => void
  onCancel: () => void
}

export function SetlistForm({ setlist, onSuccess, onCancel }: SetlistFormProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<SetlistInsert>({
    service_date: setlist?.service_date || new Date().toISOString().split('T')[0],
    period: setlist?.period || 'morning',
    observations: setlist?.observations || '',
    created_by: '00000000-0000-0000-0000-000000000000', // ID do admin padrão
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (setlist) {
        await updateSetlist(setlist.id, formData)
      } else {
        await createSetlist(formData)
      }
      onSuccess()
    } catch (error: any) {
      console.error('Erro ao salvar escala:', error)
      alert(`Erro ao salvar escala: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field: keyof SetlistInsert, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleChange('service_date', e.target.value)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="service_date">Data do Culto</Label>
          <Input
            id="service_date"
            type="date"
            value={formData.service_date}
            onChange={handleDateChange}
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
        <Textarea
          id="observations"
          value={formData.observations || ''}
          onChange={(e) => handleChange('observations', e.target.value)}
          placeholder="Observações sobre o culto (opcional)"
          rows={3}
        />
        <p className="text-xs text-muted-foreground">
          Informações adicionais sobre o culto, como tema, pregador, etc.
        </p>
      </div>

      <div className="flex justify-end gap-4 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={loading}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? 'Salvando...' : setlist ? 'Atualizar Escala' : 'Criar Escala'}
        </Button>
      </div>
    </form>
  )
}
