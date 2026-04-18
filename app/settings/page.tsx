'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Settings, ArrowLeft, Save, Bell, Users, Globe, Shield } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    notifications: true,
    emailAlerts: true,
    darkMode: false,
    language: 'pt-BR',
    timezone: 'America/Sao_Paulo',
    autoSave: true,
    showInactive: false,
  })

  const handleSettingChange = (key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }))
  }

  const handleSave = () => {
    // Em uma implementação real, aqui salvaria no banco de dados
    alert('Configurações salvas com sucesso!')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Configurações</h1>
          <p className="text-muted-foreground">
            Gerencie as configurações do sistema e preferências de usuário
          </p>
        </div>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notificações
            </CardTitle>
            <CardDescription>
              Configure como e quando receber notificações
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="notifications">Notificações do sistema</Label>
              <Select
                value={settings.notifications ? 'enabled' : 'disabled'}
                onValueChange={(value) => handleSettingChange('notifications', value === 'enabled')}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="enabled">Ativado</SelectItem>
                  <SelectItem value="disabled">Desativado</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">
                Receba alertas sobre novas escalas e atualizações
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="emailAlerts">Alertas por e-mail</Label>
              <Select
                value={settings.emailAlerts ? 'enabled' : 'disabled'}
                onValueChange={(value) => handleSettingChange('emailAlerts', value === 'enabled')}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="enabled">Ativado</SelectItem>
                  <SelectItem value="disabled">Desativado</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">
                Receba notificações por e-mail sobre suas escalas
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Preferências de Exibição
            </CardTitle>
            <CardDescription>
              Personalize como o sistema é exibido para você
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="darkMode">Modo escuro</Label>
              <Select
                value={settings.darkMode ? 'enabled' : 'disabled'}
                onValueChange={(value) => handleSettingChange('darkMode', value === 'enabled')}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="enabled">Ativado</SelectItem>
                  <SelectItem value="disabled">Desativado</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">
                Alternar entre tema claro e escuro
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="showInactive">Mostrar inativos</Label>
              <Select
                value={settings.showInactive ? 'enabled' : 'disabled'}
                onValueChange={(value) => handleSettingChange('showInactive', value === 'enabled')}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="enabled">Ativado</SelectItem>
                  <SelectItem value="disabled">Desativado</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">
                Exibir membros inativos nas listas
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="language">Idioma</Label>
              <Select
                value={settings.language}
                onValueChange={(value) => handleSettingChange('language', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pt-BR">Português (Brasil)</SelectItem>
                  <SelectItem value="en-US">English (US)</SelectItem>
                  <SelectItem value="es-ES">Español</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="timezone">Fuso horário</Label>
              <Select
                value={settings.timezone}
                onValueChange={(value) => handleSettingChange('timezone', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="America/Sao_Paulo">Brasília (UTC-3)</SelectItem>
                  <SelectItem value="America/New_York">Nova York (UTC-5)</SelectItem>
                  <SelectItem value="Europe/London">Londres (UTC+0)</SelectItem>
                  <SelectItem value="Asia/Tokyo">Tóquio (UTC+9)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Configurações do Sistema
            </CardTitle>
            <CardDescription>
              Configurações gerais do sistema de louvor
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="autoSave">Salvamento automático</Label>
              <Select
                value={settings.autoSave ? 'enabled' : 'disabled'}
                onValueChange={(value) => handleSettingChange('autoSave', value === 'enabled')}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="enabled">Ativado</SelectItem>
                  <SelectItem value="disabled">Desativado</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">
                Salvar alterações automaticamente ao editar
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="defaultPeriod">Período padrão para novas escalas</Label>
              <Select defaultValue="morning">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="morning">Manhã</SelectItem>
                  <SelectItem value="evening">Noite</SelectItem>
                  <SelectItem value="other">Outro</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="songTypes">Tipos de música padrão</Label>
              <Select defaultValue="both">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="both">Pasta e Hinário</SelectItem>
                  <SelectItem value="folder">Apenas Pasta</SelectItem>
                  <SelectItem value="hymnal">Apenas Hinário</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Segurança
            </CardTitle>
            <CardDescription>
              Configurações de segurança e privacidade
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="sessionTimeout">Tempo de sessão (minutos)</Label>
              <Input
                id="sessionTimeout"
                type="number"
                defaultValue="60"
                min="5"
                max="480"
              />
              <p className="text-sm text-muted-foreground">
                Tempo de inatividade antes do logout automático
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="passwordPolicy">Política de senha</Label>
              <Select defaultValue="medium">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Baixa (6+ caracteres)</SelectItem>
                  <SelectItem value="medium">Média (8+ com números)</SelectItem>
                  <SelectItem value="high">Alta (10+ com números e símbolos)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Link href="/">
            <Button variant="outline">Cancelar</Button>
          </Link>
          <Button onClick={handleSave}>
            <Save className="mr-2 h-4 w-4" />
            Salvar Configurações
          </Button>
        </div>
      </div>
    </div>
  )
}