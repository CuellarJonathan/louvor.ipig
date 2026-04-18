'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Loader2, Calendar, Music, Users, BarChart3, X, Download } from 'lucide-react'
import { getSongsDetailsByPeriod, getServicesDetailsByPeriod, getFullSongRankingByPeriod } from '@/lib/stats'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ExportMenu } from './export-menu'

type ModalType = 'monthly-songs' | 'yearly-songs' | 'yearly-services' | 'full-ranking'

interface StatsDetailModalProps {
  isOpen: boolean
  onClose: () => void
  type: ModalType
  title: string
  period: {
    startDate: string
    endDate: string
    label: string
  }
}

export function StatsDetailModal({ isOpen, onClose, type, title, period }: StatsDetailModalProps) {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen) {
      loadData()
    }
  }, [isOpen, type, period])

  const loadData = async () => {
    setLoading(true)
    setError(null)
    
    try {
      let result
      switch (type) {
        case 'monthly-songs':
        case 'yearly-songs':
          result = await getSongsDetailsByPeriod(period.startDate, period.endDate)
          break
        case 'yearly-services':
          result = await getServicesDetailsByPeriod(period.startDate, period.endDate)
          break
        case 'full-ranking':
          result = await getFullSongRankingByPeriod(period.startDate, period.endDate)
          break
        default:
          throw new Error('Tipo de modal não suportado')
      }
      setData(result)
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar dados')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString)
      if (isNaN(date.getTime())) {
        return dateString
      }
      return format(date, "dd/MM/yyyy", { locale: ptBR })
    } catch (error) {
      return dateString
    }
  }

  const formatPeriodLabel = () => {
    try {
      const startDate = new Date(period.startDate)
      const endDate = new Date(period.endDate)
      
      if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
        return `${period.startDate} até ${period.endDate}`
      }
      
      const start = format(startDate, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })
      const end = format(endDate, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })
      return `${start} até ${end}`
    } catch (error) {
      return `${period.startDate} até ${period.endDate}`
    }
  }

  const exportToPDF = async () => {
    try {
      // Primeiro tentar gerar PDF com texto selecionável
      await exportToPDFWithText()
    } catch (error) {
      console.error('Erro ao exportar para PDF com texto, tentando fallback com imagem:', error)
      // Fallback para o método antigo com imagem
      try {
        await exportToPDFWithImage()
      } catch (imageError) {
        console.error('Erro ao exportar para PDF com imagem:', imageError)
        alert('Erro ao exportar para PDF. Tente novamente.')
      }
    }
  }

  const exportToPDFWithImage = async () => {
    const jsPDF = (await import('jspdf')).default
    const html2canvas = (await import('html2canvas')).default
    
    // Encontrar o conteúdo principal do modal (excluindo o overlay)
    const modalContent = document.querySelector('[role="dialog"] .max-w-6xl > div:last-child')
    if (!modalContent) {
      // Fallback: tentar encontrar qualquer conteúdo
      const fallbackContent = document.querySelector('.max-w-6xl')
      if (!fallbackContent) {
        throw new Error('Conteúdo do modal não encontrado')
      }
      return generatePDFFromCanvas(fallbackContent, jsPDF, html2canvas)
    }
    
    return generatePDFFromCanvas(modalContent, jsPDF, html2canvas)
  }

  const exportToPDFWithText = async () => {
    const jsPDF = (await import('jspdf')).default
    const pdf = new jsPDF('p', 'mm', 'a4')
    
    // Configurações
    const margin = 10
    let yPos = margin
    const pageWidth = 210 - 2 * margin
    const lineHeight = 7
    const tableLineHeight = 6
    
    // Adicionar título
    pdf.setFontSize(16)
    pdf.text(title, margin, yPos)
    yPos += lineHeight * 1.5
    
    // Adicionar período
    pdf.setFontSize(10)
    pdf.text(`Período: ${formatPeriodLabel()}`, margin, yPos)
    yPos += lineHeight
    
    // Adicionar data de geração
    pdf.text(`Gerado em: ${format(new Date(), "dd/MM/yyyy 'às' HH:mm")}`, margin, yPos)
    yPos += lineHeight * 1.5
    
    // Verificar se há dados
    if (!data || data.length === 0) {
      pdf.setFontSize(12)
      pdf.text('Nenhum dado encontrado para o período selecionado.', margin, yPos)
      pdf.save(`${title.replace(/\s+/g, '_')}_${format(new Date(), 'yyyy-MM-dd_HH-mm')}.pdf`)
      return
    }
    
    // Gerar conteúdo baseado no tipo
    switch (type) {
      case 'monthly-songs':
      case 'yearly-songs':
        generateSongsDetailsPDF(pdf, margin, yPos, pageWidth, lineHeight, tableLineHeight)
        break
      case 'yearly-services':
        generateServicesDetailsPDF(pdf, margin, yPos, pageWidth, lineHeight, tableLineHeight)
        break
      case 'full-ranking':
        generateFullRankingPDF(pdf, margin, yPos, pageWidth, lineHeight, tableLineHeight)
        break
      default:
        throw new Error('Tipo de modal não suportado para exportação PDF')
    }
  }

  const generateSongsDetailsPDF = (pdf: any, margin: number, startY: number, pageWidth: number, lineHeight: number, tableLineHeight: number) => {
    let yPos = startY
    
    // Agrupar por data (mesma lógica de renderSongsDetails)
    const groupedByDate = data.reduce((acc: any, item: any) => {
      const date = item.setlists?.service_date
      if (!date) return acc
      
      if (!acc[date]) {
        acc[date] = {
          date,
          period: item.setlists?.period || 'unknown',
          songs: []
        }
      }
      acc[date].songs.push({
        position: item.position,
        number: item.songs?.number || '',
        title: item.songs?.title || '',
        type: item.songs?.song_type || 'folder',
        key: item.songs?.song_key || '-'
      })
      return acc
    }, {})

    const sortedDates = Object.keys(groupedByDate).sort().reverse()
    
    // Adicionar estatísticas resumidas (sem período duplicado)
    pdf.setFontSize(12)
    pdf.text(`Total de execuções: ${data.length}`, margin, yPos)
    yPos += lineHeight
    pdf.text(`Músicas únicas: ${new Set(data.map((item: any) => item.songs?.id || item.songs?.number || '')).size}`, margin, yPos)
    yPos += lineHeight * 1.5
    
    // Para cada data
    sortedDates.forEach((date, dateIndex) => {
      const dayData = groupedByDate[date]
      
      // Verificar se precisa de nova página
      if (yPos > 270) {
        pdf.addPage()
        yPos = margin
      }
      
      // Cabeçalho da data
      pdf.setFontSize(11)
      pdf.setFont(undefined, 'bold')
      pdf.text(`${formatDate(date)} - ${dayData.period === 'morning' ? 'Manhã' : 'Noite'}`, margin, yPos)
      yPos += lineHeight
      
      // Cabeçalho da tabela
      pdf.setFont(undefined, 'normal')
      pdf.setFontSize(10)
      const colWidths = [15, 20, 70, 25, 30] // Posição, Número, Título, Tipo, Tonalidade
      const colPositions = [margin]
      for (let i = 1; i < colWidths.length; i++) {
        colPositions[i] = colPositions[i - 1] + colWidths[i - 1]
      }
      
      // Cabeçalhos
      pdf.text('Pos', colPositions[0], yPos)
      pdf.text('Número', colPositions[1], yPos)
      pdf.text('Título', colPositions[2], yPos)
      pdf.text('Tipo', colPositions[3], yPos)
      pdf.text('Tonalidade', colPositions[4], yPos)
      yPos += tableLineHeight
      
      // Linha separadora
      pdf.line(margin, yPos - 2, margin + pageWidth, yPos - 2)
      yPos += 2
      
      // Dados das músicas
      dayData.songs
        .sort((a: any, b: any) => a.position - b.position)
        .forEach((song: any, index: number) => {
          // Verificar se precisa de nova página
          if (yPos > 270) {
            pdf.addPage()
            yPos = margin
            // Redesenhar cabeçalhos
            pdf.setFontSize(10)
            pdf.text('Pos', colPositions[0], yPos)
            pdf.text('Número', colPositions[1], yPos)
            pdf.text('Título', colPositions[2], yPos)
            pdf.text('Tipo', colPositions[3], yPos)
            pdf.text('Tonalidade', colPositions[4], yPos)
            yPos += tableLineHeight
            pdf.line(margin, yPos - 2, margin + pageWidth, yPos - 2)
            yPos += 2
          }
          
          pdf.text(song.position.toString(), colPositions[0], yPos)
          pdf.text(song.number.toString(), colPositions[1], yPos)
          
          // Truncar título se muito longo
          let title = song.title
          if (title.length > 40) {
            title = title.substring(0, 37) + '...'
          }
          pdf.text(title, colPositions[2], yPos)
          
          pdf.text(song.type === 'folder' ? 'Pasta' : 'Hinário', colPositions[3], yPos)
          pdf.text(song.key || '-', colPositions[4], yPos)
          
          yPos += tableLineHeight
        })
      
      // Espaço entre datas
      yPos += lineHeight
    })
    
    // Salvar PDF
    pdf.save(`${title.replace(/\s+/g, '_')}_${format(new Date(), 'yyyy-MM-dd_HH-mm')}.pdf`)
  }

  const generateServicesDetailsPDF = (pdf: any, margin: number, startY: number, pageWidth: number, lineHeight: number, tableLineHeight: number) => {
    let yPos = startY
    
    // Adicionar estatísticas resumidas (sem período duplicado)
    pdf.setFontSize(12)
    pdf.text(`Total de cultos: ${data.length}`, margin, yPos)
    yPos += lineHeight * 1.5
    
    // Para cada culto
    data.forEach((service: any, serviceIndex: number) => {
      // Verificar se precisa de nova página
      if (yPos > 270) {
        pdf.addPage()
        yPos = margin
      }
      
      // Cabeçalho do culto
      pdf.setFontSize(11)
      pdf.setFont(undefined, 'bold')
      pdf.text(`${formatDate(service.service_date)} - ${service.period === 'morning' ? 'Manhã' : service.period === 'evening' ? 'Noite' : 'Outro'}`, margin, yPos)
      yPos += lineHeight
      
      // Observações
      if (service.observations) {
        pdf.setFont(undefined, 'normal')
        pdf.setFontSize(10)
        pdf.text(`Observações: ${service.observations}`, margin, yPos)
        yPos += lineHeight
      }
      
      // Se houver músicas no culto
      if (service.setlist_items && service.setlist_items.length > 0) {
        // Cabeçalho da tabela
        pdf.setFontSize(10)
        const colWidths = [15, 20, 85, 30] // Posição, Número, Título, Tipo
        const colPositions = [margin]
        for (let i = 1; i < colWidths.length; i++) {
          colPositions[i] = colPositions[i - 1] + colWidths[i - 1]
        }
        
        // Cabeçalhos
        pdf.text('Pos', colPositions[0], yPos)
        pdf.text('Número', colPositions[1], yPos)
        pdf.text('Título', colPositions[2], yPos)
        pdf.text('Tipo', colPositions[3], yPos)
        yPos += tableLineHeight
        
        // Linha separadora
        pdf.line(margin, yPos - 2, margin + pageWidth, yPos - 2)
        yPos += 2
        
        // Dados das músicas
        service.setlist_items
          .sort((a: any, b: any) => a.position - b.position)
          .forEach((item: any, index: number) => {
            // Verificar se precisa de nova página
            if (yPos > 270) {
              pdf.addPage()
              yPos = margin
              // Redesenhar cabeçalhos
              pdf.setFontSize(10)
              pdf.text('Pos', colPositions[0], yPos)
              pdf.text('Número', colPositions[1], yPos)
              pdf.text('Título', colPositions[2], yPos)
              pdf.text('Tipo', colPositions[3], yPos)
              yPos += tableLineHeight
              pdf.line(margin, yPos - 2, margin + pageWidth, yPos - 2)
              yPos += 2
            }
            
            pdf.text(item.position.toString(), colPositions[0], yPos)
            pdf.text(item.songs?.number?.toString() || '', colPositions[1], yPos)
            
            // Truncar título se muito longo
            let title = item.songs?.title || ''
            if (title.length > 40) {
              title = title.substring(0, 37) + '...'
            }
            pdf.text(title, colPositions[2], yPos)
            
            pdf.text(item.songs?.song_type === 'folder' ? 'Pasta' : 'Hinário', colPositions[3], yPos)
            
            yPos += tableLineHeight
          })
      }
      
      // Espaço entre cultos
      yPos += lineHeight
    })
    
    // Salvar PDF
    pdf.save(`${title.replace(/\s+/g, '_')}_${format(new Date(), 'yyyy-MM-dd_HH-mm')}.pdf`)
  }

  const generateFullRankingPDF = (pdf: any, margin: number, startY: number, pageWidth: number, lineHeight: number, tableLineHeight: number) => {
    let yPos = startY
    
    // Adicionar estatísticas resumidas (sem período duplicado)
    pdf.setFontSize(12)
    pdf.text(`Total de músicas: ${data.length}`, margin, yPos)
    yPos += lineHeight * 1.5
    
    // Cabeçalho da tabela
    pdf.setFontSize(10)
    pdf.setFont(undefined, 'bold')
    const colWidths = [15, 20, 60, 25, 25, 45] // Posição, Número, Título, Tipo, Vezes, Últimas execuções
    const colPositions = [margin]
    for (let i = 1; i < colWidths.length; i++) {
      colPositions[i] = colPositions[i - 1] + colWidths[i - 1]
    }
    
    // Cabeçalhos
    pdf.text('Pos', colPositions[0], yPos)
    pdf.text('Número', colPositions[1], yPos)
    pdf.text('Título', colPositions[2], yPos)
    pdf.text('Tipo', colPositions[3], yPos)
    pdf.text('Vezes', colPositions[4], yPos)
    pdf.text('Últimas exec.', colPositions[5], yPos)
    yPos += tableLineHeight
    
    // Linha separadora
    pdf.line(margin, yPos - 2, margin + pageWidth, yPos - 2)
    yPos += 2
    
    // Dados
    pdf.setFont(undefined, 'normal')
    data.forEach((song: any, index: number) => {
      // Verificar se precisa de nova página
      if (yPos > 270) {
        pdf.addPage()
        yPos = margin
        // Redesenhar cabeçalhos
        pdf.setFont(undefined, 'bold')
        pdf.text('Pos', colPositions[0], yPos)
        pdf.text('Número', colPositions[1], yPos)
        pdf.text('Título', colPositions[2], yPos)
        pdf.text('Tipo', colPositions[3], yPos)
        pdf.text('Vezes', colPositions[4], yPos)
        pdf.text('Últimas exec.', colPositions[5], yPos)
        yPos += tableLineHeight
        pdf.line(margin, yPos - 2, margin + pageWidth, yPos - 2)
        yPos += 2
        pdf.setFont(undefined, 'normal')
      }
      
      pdf.text((index + 1).toString(), colPositions[0], yPos)
      pdf.text(song.number.toString(), colPositions[1], yPos)
      
      // Truncar título se muito longo
      let title = song.title
      if (title.length > 30) {
        title = title.substring(0, 27) + '...'
      }
      pdf.text(title, colPositions[2], yPos)
      
      pdf.text(song.song_type === 'folder' ? 'Pasta' : 'Hinário', colPositions[3], yPos)
      pdf.text(song.times_used.toString(), colPositions[4], yPos)
      
      // Últimas execuções (máximo 2 datas para caber)
      const dates = Array.isArray(song.dates) ? song.dates : []
      const lastDates = dates.slice(0, 2).map((date: string) => formatDate(date)).join(', ')
      pdf.text(lastDates || '-', colPositions[5], yPos)
      
      yPos += tableLineHeight
    })
    
    // Salvar PDF
    pdf.save(`${title.replace(/\s+/g, '_')}_${format(new Date(), 'yyyy-MM-dd_HH-mm')}.pdf`)
  }

  const generatePDFFromCanvas = async (element: Element, jsPDF: any, html2canvas: any) => {
    // Temporariamente esconder elementos que podem interferir
    const originalStyles: { element: Element; style: string }[] = []
    const elementsToHide = document.querySelectorAll('[data-radix-popper-content-wrapper], [role="dialog"] > div:first-child')
    
    elementsToHide.forEach(el => {
      originalStyles.push({ element: el, style: el.getAttribute('style') || '' })
      ;(el as HTMLElement).style.opacity = '0'
    })

    try {
      const canvas = await html2canvas(element as HTMLElement, {
        scale: 1.5,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        removeContainer: true,
        windowWidth: element.scrollWidth,
        windowHeight: element.scrollHeight
      })

      const imgData = canvas.toDataURL('image/png', 1.0)
      const pdf = new jsPDF('p', 'mm', 'a4')
      const imgWidth = 190 // Margem de 10mm em cada lado
      const pageHeight = 287 // Margem de 5mm em cima e embaixo
      const imgHeight = (canvas.height * imgWidth) / canvas.width
      let heightLeft = imgHeight
      let position = 5 // Margem superior

      // Adicionar título no PDF
      pdf.setFontSize(16)
      pdf.text(title, 10, 15)
      pdf.setFontSize(10)
      pdf.text(`Período: ${formatPeriodLabel()}`, 10, 22)
      pdf.text(`Gerado em: ${format(new Date(), "dd/MM/yyyy 'às' HH:mm")}`, 10, 28)
      
      position = 35 // Começar após o cabeçalho

      pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight)
      heightLeft -= (pageHeight - position)

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight
        pdf.addPage()
        pdf.addImage(imgData, 'PNG', 10, 5, imgWidth, imgHeight)
        heightLeft -= pageHeight
      }

      pdf.save(`${title.replace(/\s+/g, '_')}_${format(new Date(), 'yyyy-MM-dd_HH-mm')}.pdf`)
    } finally {
      // Restaurar estilos originais
      originalStyles.forEach(({ element, style }) => {
        if (style) {
          element.setAttribute('style', style)
        } else {
          element.removeAttribute('style')
        }
      })
    }
  }

  const exportToExcel = async () => {
    try {
      const XLSX = await import('xlsx')
      
      let worksheetData: any[] = []
      
      switch (type) {
        case 'monthly-songs':
        case 'yearly-songs':
          // Agrupar por data
          const groupedByDate = data.reduce((acc: any, item: any) => {
            const date = item.setlists?.service_date
            if (!date) return acc
            
            if (!acc[date]) {
              acc[date] = {
                date,
                period: item.setlists?.period || 'unknown',
                songs: []
              }
            }
            acc[date].songs.push({
              position: item.position,
              number: item.songs?.number || '',
              title: item.songs?.title || '',
              type: item.songs?.song_type === 'folder' ? 'Pasta' : 'Hinário',
              key: item.songs?.song_key || '-'
            })
            return acc
          }, {})

          Object.keys(groupedByDate).sort().reverse().forEach(date => {
            const dayData = groupedByDate[date]
            worksheetData.push({
              'Data': formatDate(date),
              'Período': dayData.period === 'morning' ? 'Manhã' : 'Noite',
              'Posição': '',
              'Número': '',
              'Título': '',
              'Tipo': '',
              'Tonalidade': ''
            })
            
            dayData.songs
              .sort((a: any, b: any) => a.position - b.position)
              .forEach((song: any) => {
                worksheetData.push({
                  'Data': '',
                  'Período': '',
                  'Posição': song.position,
                  'Número': song.number,
                  'Título': song.title,
                  'Tipo': song.type,
                  'Tonalidade': song.key
                })
              })
              
            worksheetData.push({}) // Linha em branco entre datas
          })
          break

        case 'yearly-services':
          data.forEach((service: any) => {
            worksheetData.push({
              'Data': formatDate(service.service_date),
              'Período': service.period === 'morning' ? 'Manhã' : service.period === 'evening' ? 'Noite' : 'Outro',
              'Observações': service.observations || '',
              'Posição': '',
              'Número': '',
              'Título': '',
              'Tipo': ''
            })
            
            if (service.setlist_items && service.setlist_items.length > 0) {
              service.setlist_items
                .sort((a: any, b: any) => a.position - b.position)
                .forEach((item: any) => {
                  worksheetData.push({
                    'Data': '',
                    'Período': '',
                    'Observações': '',
                    'Posição': item.position,
                    'Número': item.songs?.number || '',
                    'Título': item.songs?.title || '',
                    'Tipo': item.songs?.song_type === 'folder' ? 'Pasta' : 'Hinário'
                  })
                })
            }
            
            worksheetData.push({}) // Linha em branco entre cultos
          })
          break

        case 'full-ranking':
          worksheetData.push({
            'Posição': 'Posição',
            'Número': 'Número',
            'Título': 'Título',
            'Tipo': 'Tipo',
            'Vezes Tocada': 'Vezes Tocada',
            'Últimas Execuções': 'Últimas Execuções'
          })
          
          data.forEach((song: any, index: number) => {
            const dates = Array.isArray(song.dates) ? song.dates : []
            worksheetData.push({
              'Posição': index + 1,
              'Número': song.number,
              'Título': song.title,
              'Tipo': song.song_type === 'folder' ? 'Pasta' : 'Hinário',
              'Vezes Tocada': song.times_used,
              'Últimas Execuções': dates.slice(0, 3).map((date: string) => formatDate(date)).join(', ')
            })
          })
          break
      }

      // Remover última linha em branco se existir
      if (worksheetData.length > 0 && Object.keys(worksheetData[worksheetData.length - 1]).length === 0) {
        worksheetData.pop()
      }

      const worksheet = XLSX.utils.json_to_sheet(worksheetData)
      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Dados')
      
      XLSX.writeFile(workbook, `${title.replace(/\s+/g, '_')}_${format(new Date(), 'yyyy-MM-dd')}.xlsx`)
    } catch (error) {
      console.error('Erro ao exportar para Excel:', error)
      alert('Erro ao exportar para Excel. Tente novamente.')
    }
  }

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2">Carregando dados...</span>
        </div>
      )
    }

    if (error) {
      return (
        <div className="text-center py-12 text-red-500">
          <X className="h-12 w-12 mx-auto mb-4" />
          <p className="font-medium">Erro ao carregar dados</p>
          <p className="text-sm mt-2">{error}</p>
          <Button onClick={loadData} className="mt-4">
            Tentar novamente
          </Button>
        </div>
      )
    }

    if (!data || data.length === 0) {
      return (
        <div className="text-center py-12 text-muted-foreground">
          <Calendar className="h-12 w-12 mx-auto mb-4" />
          <p className="font-medium">Nenhum dado encontrado</p>
          <p className="text-sm mt-2">Não há registros para o período selecionado.</p>
        </div>
      )
    }

    switch (type) {
      case 'monthly-songs':
      case 'yearly-songs':
        return renderSongsDetails()
      case 'yearly-services':
        return renderServicesDetails()
      case 'full-ranking':
        return renderFullRanking()
      default:
        return null
    }
  }

  const renderSongsDetails = () => {
    // Agrupar por data para melhor visualização
    const groupedByDate = data.reduce((acc: any, item: any) => {
      const date = item.setlists?.service_date
      if (!date) return acc
      
      if (!acc[date]) {
        acc[date] = {
          date,
          period: item.setlists?.period || 'unknown',
          songs: []
        }
      }
      acc[date].songs.push({
        position: item.position,
        number: item.songs?.number || '',
        title: item.songs?.title || '',
        type: item.songs?.song_type || 'folder',
        key: item.songs?.song_key || '-'
      })
      return acc
    }, {})

    const sortedDates = Object.keys(groupedByDate).sort().reverse()

    return (
      <div className="space-y-6">
        <div className="bg-muted p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Total de execuções</p>
              <p className="text-2xl font-bold">{data.length}</p>
            </div>
            <div>
              <p className="text-sm font-medium">Músicas únicas</p>
              <p className="text-2xl font-bold">
                {new Set(data.map((item: any) => item.songs?.id || item.songs?.number || '')).size}
              </p>
            </div>
          </div>
        </div>

        {sortedDates.map((date) => {
          const dayData = groupedByDate[date]
          return (
            <div key={date} className="border rounded-lg overflow-hidden">
              <div className="bg-accent px-4 py-2 flex items-center justify-between">
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-2" />
                  <span className="font-medium">{formatDate(date)}</span>
                </div>
                <span className="text-sm px-2 py-1 bg-primary text-primary-foreground rounded">
                  {dayData.period === 'morning' ? 'Manhã' : 'Noite'}
                </span>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Posição</TableHead>
                    <TableHead>Número</TableHead>
                    <TableHead>Título</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Tonalidade</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dayData.songs
                    .sort((a: any, b: any) => a.position - b.position)
                    .map((song: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{song.position}</TableCell>
                        <TableCell>{song.number}</TableCell>
                        <TableCell>{song.title}</TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            song.type === 'folder' 
                              ? 'bg-blue-100 text-blue-800' 
                              : 'bg-green-100 text-green-800'
                          }`}>
                            {song.type === 'folder' ? 'Pasta' : 'Hinário'}
                          </span>
                        </TableCell>
                        <TableCell>{song.key || '-'}</TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </div>
          )
        })}
      </div>
    )
  }

  const renderServicesDetails = () => {
    return (
      <div className="space-y-4">
        <div className="bg-muted p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Total de cultos</p>
              <p className="text-2xl font-bold">{data.length}</p>
            </div>
            <div>
              <p className="text-sm font-medium">Período</p>
              <p className="text-lg font-medium">{formatPeriodLabel()}</p>
            </div>
          </div>
        </div>

        {data.map((service: any) => (
          <div key={service.id} className="border rounded-lg overflow-hidden">
            <div className="bg-accent px-4 py-2 flex items-center justify-between">
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-2" />
                <span className="font-medium">{formatDate(service.service_date)}</span>
              </div>
              <span className="text-sm px-2 py-1 bg-primary text-primary-foreground rounded">
                {service.period === 'morning' ? 'Manhã' : service.period === 'evening' ? 'Noite' : 'Outro'}
              </span>
            </div>
            {service.observations && (
              <div className="px-4 py-2 bg-yellow-50 border-b">
                <p className="text-sm text-yellow-800">{service.observations}</p>
              </div>
            )}
            {service.setlist_items && service.setlist_items.length > 0 && (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Posição</TableHead>
                    <TableHead>Número</TableHead>
                    <TableHead>Título</TableHead>
                    <TableHead>Tipo</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {service.setlist_items
                    .sort((a: any, b: any) => a.position - b.position)
                    .map((item: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{item.position}</TableCell>
                        <TableCell>{item.songs?.number}</TableCell>
                        <TableCell>{item.songs?.title}</TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            item.songs?.song_type === 'folder' 
                              ? 'bg-blue-100 text-blue-800' 
                              : 'bg-green-100 text-green-800'
                          }`}>
                            {item.songs?.song_type === 'folder' ? 'Pasta' : 'Hinário'}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            )}
          </div>
        ))}
      </div>
    )
  }

  const renderFullRanking = () => {
    return (
      <div className="space-y-4">
        <div className="bg-muted p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Total de músicas</p>
              <p className="text-2xl font-bold">{data.length}</p>
            </div>
            <div>
              <p className="text-sm font-medium">Período</p>
              <p className="text-lg font-medium">{formatPeriodLabel()}</p>
            </div>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Posição</TableHead>
              <TableHead>Número</TableHead>
              <TableHead>Título</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Vezes tocada</TableHead>
              <TableHead>Últimas execuções</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((song: any, index: number) => {
              // Garantir que dates seja um array
              const dates = Array.isArray(song.dates) ? song.dates : []
              return (
                <TableRow key={song.id || index}>
                  <TableCell className="font-medium">{index + 1}</TableCell>
                  <TableCell>{song.number || ''}</TableCell>
                  <TableCell>{song.title || ''}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      song.song_type === 'folder' 
                        ? 'bg-blue-100 text-blue-800' 
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {song.song_type === 'folder' ? 'Pasta' : 'Hinário'}
                    </span>
                  </TableCell>
                  <TableCell className="font-bold">{song.times_used || 0}</TableCell>
                  <TableCell>
                    <div className="text-xs text-muted-foreground">
                      {dates.slice(0, 3).map((date: string, i: number) => (
                        <div key={i}>{formatDate(date)}</div>
                      ))}
                      {dates.length > 3 && (
                        <div className="mt-1">+{dates.length - 3} datas</div>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="flex items-center gap-2">
                {type === 'monthly-songs' && <Music className="h-5 w-5" />}
                {type === 'yearly-songs' && <Music className="h-5 w-5" />}
                {type === 'yearly-services' && <Users className="h-5 w-5" />}
                {type === 'full-ranking' && <BarChart3 className="h-5 w-5" />}
                {title}
              </DialogTitle>
              <DialogDescription>
                Detalhes completos para o período: {formatPeriodLabel()}
              </DialogDescription>
            </div>
            <ExportMenu
              onExportPDF={exportToPDF}
              onExportExcel={exportToExcel}
              disabled={loading || !data || data.length === 0}
            />
          </div>
        </DialogHeader>
        
        <div className="mt-4">
          {renderContent()}
        </div>
      </DialogContent>
    </Dialog>
  )
}
