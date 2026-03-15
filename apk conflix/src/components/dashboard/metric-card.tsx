// FILE: src/components/dashboard/metric-card.tsx
import { cn, formatCurrency, formatPercentage } from '@/lib/utils'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface MetricCardProps {
  title: string
  value: string | number
  change?: number
  changeLabel?: string
  badge?: string
  icon: React.ReactNode
  gradient?: boolean
  format?: 'currency' | 'number' | 'percentage' | 'text'
  className?: string
}

export function MetricCard({
  title,
  value,
  change,
  changeLabel,
  badge,
  icon,
  gradient = false,
  format = 'text',
  className,
}: MetricCardProps) {
  const formattedValue = () => {
    if (format === 'currency' && typeof value === 'number') return formatCurrency(value)
    if (format === 'percentage' && typeof value === 'number') return formatPercentage(value)
    if (format === 'number' && typeof value === 'number') return value.toLocaleString('pt-BR')
    return value
  }

  const isPositive = change !== undefined && change >= 0

  if (gradient) {
    return (
      <div
        className={cn(
          'relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br from-brand-primary to-brand-secondary text-white',
          className
        )}
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-8 translate-x-8" />
        <div className="absolute bottom-0 left-0 w-20 h-20 bg-white/10 rounded-full translate-y-8 -translate-x-8" />
        <div className="relative">
          <div className="flex items-center justify-between mb-4">
            <p className="text-white/80 text-sm font-medium">{title}</p>
            <div className="p-2 bg-white/20 rounded-lg">{icon}</div>
          </div>
          <p className="text-3xl font-bold">{formattedValue()}</p>
          {change !== undefined && (
            <div className="flex items-center gap-1 mt-2">
              {isPositive ? (
                <TrendingUp className="w-3.5 h-3.5 text-white/80" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5 text-white/80" />
              )}
              <span className="text-sm text-white/80">
                {isPositive ? '+' : ''}{formatPercentage(change)} {changeLabel || 'vs. mês anterior'}
              </span>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'bg-card border border-app rounded-2xl p-6 transition-all duration-200 hover:shadow-lg',
        className
      )}
    >
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-medium text-muted">{title}</p>
        <div className="p-2.5 bg-primary-soft rounded-xl text-primary">{icon}</div>
      </div>
      <p className="text-2xl font-bold text-app">{formattedValue()}</p>
      {badge && (
        <span className="inline-block mt-2 px-2 py-0.5 text-xs font-medium bg-primary-soft text-primary rounded-full">
          {badge}
        </span>
      )}
      {change !== undefined && (
        <div className="flex items-center gap-1 mt-2">
          {isPositive ? (
            <TrendingUp className="w-3.5 h-3.5 text-green-500" />
          ) : (
            <TrendingDown className="w-3.5 h-3.5 text-red-500" />
          )}
          <span className={cn('text-sm font-medium', isPositive ? 'text-green-500' : 'text-red-500')}>
            {isPositive ? '+' : ''}{formatPercentage(change)}
          </span>
          {changeLabel && (
            <span className="text-sm text-muted">{changeLabel}</span>
          )}
        </div>
      )}
    </div>
  )
}
