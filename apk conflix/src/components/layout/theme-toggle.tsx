// FILE: src/components/layout/theme-toggle.tsx
'use client'

import { useAppStore } from '@/stores/app-store'
import { Sun, Moon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ThemeToggleProps {
  className?: string
  size?: 'sm' | 'md'
}

export function ThemeToggle({ className, size = 'md' }: ThemeToggleProps) {
  const { theme, toggleTheme } = useAppStore()

  return (
    <button
      onClick={toggleTheme}
      className={cn(
        'relative flex items-center rounded-full border border-app bg-card transition-all duration-300 hover:border-brand-primary',
        size === 'sm' ? 'w-12 h-6 p-0.5' : 'w-14 h-7 p-0.5',
        className
      )}
      aria-label={theme === 'light' ? 'Ativar modo escuro' : 'Ativar modo claro'}
    >
      <span
        className={cn(
          'flex items-center justify-center rounded-full bg-gradient-to-r from-brand-primary to-brand-secondary transition-all duration-300 shadow-sm',
          size === 'sm' ? 'w-5 h-5' : 'w-6 h-6',
          theme === 'dark' ? (size === 'sm' ? 'translate-x-6' : 'translate-x-7') : 'translate-x-0'
        )}
      >
        {theme === 'light' ? (
          <Sun className={cn('text-white', size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5')} />
        ) : (
          <Moon className={cn('text-white', size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5')} />
        )}
      </span>
    </button>
  )
}
