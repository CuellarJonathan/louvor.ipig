'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-react'
import { MedleyForm } from '@/components/medley-form'
import { getMedleyById, type Medley } from '@/lib/medleys'

export default function EditMedleyPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const [medley, setMedley] = useState<Medley | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadMedley()
  }, [id])

  async function loadMedley() {
    try {
      const data = await getMedleyById(id)
      setMedley(data)
    } catch (error) {
      console.error('Erro ao carregar medley:', error)
      toast.error('Erro ao carregar medley')
      router.push('/medleys')
    } finally {
      setLoading(false)
    }
  }

  const handleSuccess = () => {
    toast.success('Medley atualizada com sucesso')
    router.push(`/medleys/${id}`)
  }

  const handleCancel = () => {
    router.push(`/medleys/${id}`)
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center gap-2 mb-6">
          <Button variant="outline" size="icon" onClick={() => router.push(`/medleys/${id}`)}>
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
      <div className="flex items-center gap-2 mb-6">
        <Button variant="outline" size="icon" onClick={() => router.push(`/medleys/${id}`)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Editar Medley</h1>
          <p className="text-muted-foreground">Atualize os detalhes da medley</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Formulário de Edição</CardTitle>
          <CardDescription>
            Atualize os detalhes da medley "{medley.name}"
          </CardDescription>
        </CardHeader>
        <CardContent>
          <MedleyForm 
            medley={medley} 
            onSuccess={handleSuccess} 
            onCancel={handleCancel} 
          />
        </CardContent>
      </Card>
    </div>
  )
}