'use client'

import { cn, getInitials } from '@/lib/utils'
import { useAppStore } from '@/stores/app-store'
import {
  LayoutDashboard,
  Calculator,
  Package,
  ShoppingBag,
  Calendar,
  TrendingUp,
  Settings,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navItems = [
  { href: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/precificacao', icon: Calculator, label: 'Precificação' },
  { href: '/ingredientes', icon: Package, label: 'Ingredientes' },
  { href: '/pedidos', icon: ShoppingBag, label: 'Pedidos' },
  { href: '/agenda', icon: Calendar, label: 'Agenda' },
  { href: '/financeiro', icon: TrendingUp, label: 'Financeiro' },
  { href: '/configuracoes', icon: Settings, label: 'Configurações' },
]

interface SidebarProps {
  mobileOpen?: boolean
  onMobileClose?: () => void
}

export function Sidebar({ mobileOpen = false, onMobileClose }: SidebarProps) {
  const pathname = usePathname()
  const { sidebarCollapsed, toggleSidebar, settings } = useAppStore()

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/'
    return pathname.startsWith(href)
  }

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={cn(
        'flex items-center px-4 py-5 border-b border-[#2A2A38]',
        sidebarCollapsed ? 'justify-center' : 'justify-between'
      )}>
        {!sidebarCollapsed && (
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold text-sm">C</span>
            </div>
            <span className="text-white font-bold text-xl gradient-text">Conflix</span>
          </Link>
        )}
        {sidebarCollapsed && (
          <Link href="/">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center">
              <span className="text-white font-bold text-sm">C</span>
            </div>
          </Link>
        )}

        <div className="flex items-center gap-2">
          {onMobileClose && (
            <button
              onClick={onMobileClose}
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors lg:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          )}
          <button
            onClick={toggleSidebar}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors hidden lg:flex"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon
          const active = isActive(item.href)

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onMobileClose}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative',
                sidebarCollapsed ? 'justify-center' : '',
                active
                  ? 'bg-gradient-to-r from-brand-primary/20 to-brand-secondary/20 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-white/10'
              )}
              title={sidebarCollapsed ? item.label : undefined}
            >
              {active && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-gradient-to-b from-brand-primary to-brand-secondary rounded-r-full" />
              )}
              <Icon
                className={cn(
                  'w-5 h-5 flex-shrink-0 transition-colors',
                  active ? 'text-brand-primary' : 'group-hover:text-brand-primary'
                )}
              />
              {!sidebarCollapsed && (
                <span className="text-sm font-medium">{item.label}</span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* User section */}
      <div className={cn(
        'p-3 border-t border-[#2A2A38]',
        sidebarCollapsed ? 'flex justify-center' : ''
      )}>
        <div className={cn(
          'flex items-center gap-3',
          sidebarCollapsed ? 'flex-col' : ''
        )}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
            {settings.businessName ? getInitials(settings.businessName) : 'C'}
          </div>
          {!sidebarCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {settings.businessName || 'Minha Confeitaria'}
              </p>
              <p className="text-xs text-gray-500 truncate">Confeiteiro(a)</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          'hidden lg:flex flex-col h-full bg-dark-sidebar border-r border-[#2A2A38] transition-all duration-300',
          sidebarCollapsed ? 'w-[72px]' : 'w-64'
        )}
      >
        {sidebarContent}
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onMobileClose}
          />
          <aside className="absolute left-0 top-0 h-full w-72 bg-dark-sidebar flex flex-col shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  )
}
