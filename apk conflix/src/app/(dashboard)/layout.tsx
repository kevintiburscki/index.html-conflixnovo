'use client'

import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { Sidebar } from '@/components/layout/sidebar'
import { Header } from '@/components/layout/header'
import { ToastProvider } from '@/components/ui/toast'
import { useAppStore } from '@/stores/app-store'
import { ingredientStorage } from '@/lib/storage'

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/precificacao': 'Precificação',
  '/ingredientes': 'Ingredientes',
  '/pedidos': 'Pedidos',
  '/pedidos/novo': 'Novo Pedido',
  '/agenda': 'Agenda',
  '/financeiro': 'Financeiro',
  '/configuracoes': 'Configurações',
}

function getPageTitle(pathname: string): string {
  if (pageTitles[pathname]) return pageTitles[pathname]
  for (const [path, title] of Object.entries(pageTitles)) {
    if (pathname.startsWith(path) && path !== '/') return title
  }
  return 'Conflix'
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { theme, setTheme } = useAppStore()

  // Aplica o tema salvo e semeia ingredientes padrão na primeira abertura
  useEffect(() => {
    setTheme(theme)
    ingredientStorage.seedDefaults()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <ToastProvider>
      <div className="flex h-screen bg-app overflow-hidden">
        <Sidebar
          mobileOpen={mobileMenuOpen}
          onMobileClose={() => setMobileMenuOpen(false)}
        />

        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <Header
            title={getPageTitle(pathname)}
            onMobileMenuOpen={() => setMobileMenuOpen(true)}
          />
          <main className="flex-1 overflow-y-auto">
            <div className="p-4 md:p-6">
              {children}
            </div>
          </main>
        </div>
      </div>
    </ToastProvider>
  )
}
