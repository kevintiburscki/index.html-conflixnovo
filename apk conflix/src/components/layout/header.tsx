'use client'

import { cn, getInitials } from '@/lib/utils'
import { useAppStore } from '@/stores/app-store'
import { Menu, Bell, ChevronDown, Settings } from 'lucide-react'
import { ThemeToggle } from './theme-toggle'
import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'

interface HeaderProps {
  title: string
  onMobileMenuOpen?: () => void
}

export function Header({ title, onMobileMenuOpen }: HeaderProps) {
  const { settings } = useAppStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header className="h-16 bg-card border-b border-app flex items-center justify-between px-4 md:px-6 flex-shrink-0 transition-app">
      <div className="flex items-center gap-3">
        {/* Mobile menu button */}
        <button
          onClick={onMobileMenuOpen}
          className="p-2 rounded-lg hover:bg-primary-soft text-muted hover:text-primary transition-colors lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Page title */}
        <h1 className="text-lg font-semibold text-app">{title}</h1>
      </div>

      <div className="flex items-center gap-2 md:gap-3">
        {/* Theme toggle */}
        <ThemeToggle size="sm" />

        {/* Notifications */}
        <button className="relative p-2 rounded-lg hover:bg-primary-soft text-muted hover:text-primary transition-colors">
          <Bell className="w-5 h-5" />
        </button>

        {/* User menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-primary-soft transition-colors"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center text-white text-xs font-bold">
              {settings.businessName ? getInitials(settings.businessName) : 'C'}
            </div>
            <div className="hidden md:flex flex-col items-start">
              <span className="text-sm font-medium text-app leading-none">
                {settings.businessName || 'Minha Confeitaria'}
              </span>
              <span className="text-xs text-muted leading-none mt-0.5">Confeiteiro(a)</span>
            </div>
            <ChevronDown className={cn(
              'w-4 h-4 text-muted transition-transform hidden md:block',
              menuOpen && 'rotate-180'
            )} />
          </button>

          {/* Dropdown */}
          {menuOpen && (
            <div className="absolute right-0 top-full mt-2 w-52 bg-card border border-app rounded-xl shadow-lg overflow-hidden z-50 animate-fade-in">
              <div className="p-3 border-b border-app">
                <p className="text-sm font-medium text-app">
                  {settings.businessName || 'Minha Confeitaria'}
                </p>
                <p className="text-xs text-muted mt-0.5">
                  {settings.ownerName || 'Confeiteiro(a)'}
                </p>
              </div>
              <div className="p-1.5">
                <Link
                  href="/configuracoes"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-muted hover:text-app hover:bg-primary-soft transition-colors"
                >
                  <Settings className="w-4 h-4" />
                  Configurações
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
