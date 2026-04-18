'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Music, Upload, Download, FileText, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function ChordsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gerenciar Cifras</h1>
          <p className="text-muted-foreground">
            Upload e gerenciamento de arquivos de cifra para as músicas
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Upload de Cifras</CardTitle>
            <CardDescription>
              Envie arquivos de cifra (PDF, DOC, TXT) para as músicas
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-sm text-muted-foreground mb-4">
                Arraste e solte arquivos aqui ou clique para selecionar
              </p>
              <Button>
                <Upload className="mr-2 h-4 w-4" />
                Selecionar Arquivos
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Formatos suportados: PDF, DOC, DOCX, TXT (até 10MB cada)
            </p>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Cifras Recentes</CardTitle>
            <CardDescription>
              Últimos arquivos de cifra enviados
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  <FileText className="h-8 w-8 text-blue-500" />
                  <div>
                    <p className="font-medium">Hino 123 - Grande é Tu</p>
                    <p className="text-sm text-muted-foreground">PDF • 2.4 MB • 15/03/2024</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="h-3 w-3 mr-1" />
                    Baixar
                  </Button>
                  <Button variant="outline" size="sm">
                    Visualizar
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  <FileText className="h-8 w-8 text-green-500" />
                  <div>
                    <p className="font-medium">Pasta 45 - Te Adoramos</p>
                    <p className="text-sm text-muted-foreground">DOCX • 1.8 MB • 10/03/2024</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="h-3 w-3 mr-1" />
                    Baixar
                  </Button>
                  <Button variant="outline" size="sm">
                    Visualizar
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  <FileText className="h-8 w-8 text-purple-500" />
                  <div>
                    <p className="font-medium">Medley Páscoa</p>
                    <p className="text-sm text-muted-foreground">PDF • 3.2 MB • 05/03/2024</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="h-3 w-3 mr-1" />
                    Baixar
                  </Button>
                  <Button variant="outline" size="sm">
                    Visualizar
                  </Button>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <Link href="/songs">
                <Button className="w-full">
                  <Music className="mr-2 h-4 w-4" />
                  Ver todas as músicas com cifras
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Instruções</CardTitle>
          <CardDescription>
            Como gerenciar cifras no sistema
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <h3 className="font-medium">1. Upload</h3>
              <p className="text-sm text-muted-foreground">
                Faça upload dos arquivos de cifra para cada música. O sistema organizará automaticamente por número e título.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-medium">2. Organização</h3>
              <p className="text-sm text-muted-foreground">
                As cifras são vinculadas às músicas correspondentes. Você pode ter múltiplas versões da mesma cifra.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-medium">3. Acesso</h3>
              <p className="text-sm text-muted-foreground">
                As cifras ficam disponíveis para download pelos integrantes durante a preparação dos cultos.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}