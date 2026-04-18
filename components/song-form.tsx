'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { createSong, updateSong, type Song, type SongInsert } from '@/lib/songs'

interface SongFormProps {
  song?: Song | null
  onSuccess?: () => void
  onCancel?: () => void
}

const SONG_TYPES = [
  { value: 'folder', label: 'Pasta' },
  { value: 'hymnal', label: 'Hinário' },
  { value: 'other', label: 'Outro' },
]

const COMMON_KEYS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

export function SongForm({ song, onSuccess, onCancel }: SongFormProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<SongInsert>({
    number: song?.number || 1,
    title: song?.title || '',
    lyrics: song?.lyrics || '',
    song_key: song?.song_key || 'C',
    author: song?.author || '',
    song_type: song?.song_type || 'folder',
    tags: song?.tags || [],
    observations: song?.observations || '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (song) {
        // Editar música existente
        await updateSong(song.id, formData)
        toast.success('Música atualizada com sucesso')
      } else {
        // Criar nova música
        await createSong(formData)
        toast.success('Música criada com sucesso')
      }
      
      onSuccess?.()
    } catch (error) {
      toast.error(`Erro ao ${song ? 'atualizar' : 'criar'} música`)
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field: keyof SongInsert, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleTagsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const tags = e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag)
    handleChange('tags', tags)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="number">Número</Label>
          <Input
            id="number"
            type="number"
            min="1"
            value={formData.number}
            onChange={(e) => handleChange('number', parseInt(e.target.value) || 1)}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="song_type">Tipo</Label>
          <Select
            value={formData.song_type}
            onValueChange={(value) => handleChange('song_type', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione o tipo" />
            </SelectTrigger>
            <SelectContent>
              {SONG_TYPES.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="title">Título *</Label>
        <Input
          id="title"
          value={formData.title}
          onChange={(e) => handleChange('title', e.target.value)}
          placeholder="Digite o título da música"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="song_key">Tom</Label>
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
        </div>

        <div className="space-y-2">
          <Label htmlFor="author">Autor</Label>
          <Input
            id="author"
            value={formData.author || ''}
            onChange={(e) => handleChange('author', e.target.value)}
            placeholder="Nome do autor"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="lyrics">Letra</Label>
        <Textarea
          id="lyrics"
          value={formData.lyrics || ''}
          onChange={(e) => handleChange('lyrics', e.target.value)}
          placeholder="Digite a letra completa da música"
          rows={4}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="tags">Tags (separadas por vírgula)</Label>
        <Input
          id="tags"
          value={formData.tags?.join(', ') || ''}
          onChange={handleTagsChange}
          placeholder="ex: adoração, início, festa"
        />
        <p className="text-xs text-muted-foreground">
          Use tags para facilitar a busca e filtragem
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="observations">Observações</Label>
        <Textarea
          id="observations"
          value={formData.observations || ''}
          onChange={(e) => handleChange('observations', e.target.value)}
          placeholder="Observações adicionais sobre a música"
          rows={2}
        />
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
          {loading ? 'Salvando...' : song ? 'Atualizar' : 'Criar'}
        </Button>
      </div>
    </form>
  )
}
