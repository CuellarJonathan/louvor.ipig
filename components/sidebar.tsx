'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  Home, 
  Music, 
  Calendar, 
  BarChart3, 
  FileMusic, 
  Settings, 
  LogIn, 
  User,
  Menu,
  X,
  ListMusic,
  Users
} from 'lucide-react'
import { useAuth } from './auth-provider'

const navigation = [
  { name: 'Dashboard', href: '/', icon: Home },
  { name: 'Músicas', href: '/songs', icon: Music },
  { name: 'Medleys', href: '/medleys', icon: ListMusic },
  { name: 'Escalas', href: '/setlists', icon: Calendar },
  { name: 'Integrantes', href: '/members', icon: Users },
  { name: 'Estatísticas', href: '/stats', icon: BarChart3 },
  { name: 'Cifras', href: '/chords', icon: FileMusic },
  { name: 'Configurações', href: '/settings', icon: Settings },
]

export function Sidebar() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()
  const { user, signOut } = useAuth()

  return (
    <>
      {/* Mobile menu button */}
      <button
        type="button"
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-md bg-primary text-primary-foreground"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar for desktop */}
      <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0">
        <div className="flex flex-col flex-grow border-r bg-card pt-5">
          <div className="flex items-center px-6 pb-4">
            <Music className="h-8 w-8 text-primary" />
            <div className="ml-3">
              <h2 className="text-lg font-semibold">Louvor IPIG</h2>
              <p className="text-sm text-muted-foreground">Sistema de gerenciamento</p>
            </div>
          </div>
          <div className="flex-grow mt-5">
            <nav className="px-4 space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                      isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'text-foreground hover:bg-accent'
                    }`}
                  >
                    <Icon className="mr-3 h-5 w-5" />
                    {item.name}
                  </Link>
                )
              })}
            </nav>
          </div>
          <div className="border-t px-6 py-4">
            {user ? (
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
                    <User className="h-5 w-5 text-primary-foreground" />
                  </div>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium">{user.full_name || user.email}</p>
                  <p className="text-xs text-muted-foreground capitalize">{user.user_role}</p>
                </div>
                <button
                  onClick={() => signOut()}
                  className="ml-auto text-sm text-muted-foreground hover:text-foreground"
                >
                  Sair
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="flex items-center justify-center w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-primary-foreground bg-primary hover:bg-primary/90"
              >
                <LogIn className="mr-2 h-4 w-4" />
                Entrar
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="fixed inset-y-0 left-0 w-64 bg-card">
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between px-6 py-4 border-b">
                <div className="flex items-center">
                  <Music className="h-8 w-8 text-primary" />
                  <div className="ml-3">
                    <h2 className="text-lg font-semibold">Louvor IPIG</h2>
                  </div>
                </div>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="p-2 rounded-md hover:bg-accent"
                >
                  <X size={20} />
                </button>
              </div>
              <nav className="flex-1 px-4 py-6 space-y-1">
                {navigation.map((item) => {
                  const Icon = item.icon
                  const isActive = pathname === item.href
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                        isActive
                          ? 'bg-primary text-primary-foreground'
                          : 'text-foreground hover:bg-accent'
                      }`}
                    >
                      <Icon className="mr-3 h-5 w-5" />
                      {item.name}
                    </Link>
                  )
                })}
              </nav>
              <div className="border-t px-6 py-4">
                {user ? (
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
                        <User className="h-5 w-5 text-primary-foreground" />
                      </div>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium">{user.full_name || user.email}</p>
                      <p className="text-xs text-muted-foreground capitalize">{user.user_role}</p>
                    </div>
                  </div>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setSidebarOpen(false)}
                    className="flex items-center justify-center w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-primary-foreground bg-primary hover:bg-primary/90"
                  >
                    <LogIn className="mr-2 h-4 w-4" />
                    Entrar
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Spacer for desktop sidebar */}
      <div className="hidden lg:block lg:w-64" />
    </>
  )
}
