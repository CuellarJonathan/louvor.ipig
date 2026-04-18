'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { FileText, Table } from 'lucide-react'

interface ExportMenuProps {
  onExportPDF: () => Promise<void>
  onExportExcel: () => Promise<void>
  disabled?: boolean
}

export function ExportMenu({ onExportPDF, onExportExcel, disabled = false }: ExportMenuProps) {
  const [isExportingPDF, setIsExportingPDF] = useState(false)
  const [isExportingExcel, setIsExportingExcel] = useState(false)

  const handleExportPDF = async () => {
    setIsExportingPDF(true)
    try {
      await onExportPDF()
    } finally {
      setIsExportingPDF(false)
    }
  }

  const handleExportExcel = async () => {
    setIsExportingExcel(true)
    try {
      await onExportExcel()
    } finally {
      setIsExportingExcel(false)
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Button 
        variant="outline" 
        size="sm" 
        onClick={handleExportPDF}
        disabled={disabled || isExportingPDF || isExportingExcel}
        className="flex items-center gap-2"
      >
        <FileText className="h-4 w-4" />
        {isExportingPDF ? 'Exportando...' : 'PDF'}
      </Button>
      
      <Button 
        variant="outline" 
        size="sm" 
        onClick={handleExportExcel}
        disabled={disabled || isExportingExcel || isExportingPDF}
        className="flex items-center gap-2"
      >
        <Table className="h-4 w-4" />
        {isExportingExcel ? 'Exportando...' : 'Excel'}
      </Button>
    </div>
  )
}