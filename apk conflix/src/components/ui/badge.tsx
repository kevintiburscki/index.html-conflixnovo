// FILE: src/components/ui/badge.tsx
import { cn } from '@/lib/utils'
import { OrderStatus, ORDER_STATUS_LABELS } from '@/types'

interface BadgeProps {
  children?: React.ReactNode
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'gray'
  size?: 'sm' | 'md'
  className?: string
  dot?: boolean
}

const variantStyles = {
  default: 'bg-primary-soft text-primary',
  success: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  warning: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  danger: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  info: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  gray: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
}

const dotStyles = {
  default: 'bg-brand-primary',
  success: 'bg-green-500',
  warning: 'bg-yellow-500',
  danger: 'bg-red-500',
  info: 'bg-blue-500',
  gray: 'bg-gray-500',
}

export function Badge({ children, variant = 'default', size = 'sm', className, dot = false }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 font-medium rounded-full',
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm',
        variantStyles[variant],
        className
      )}
    >
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', dotStyles[variant])} />}
      {children}
    </span>
  )
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const variantMap: Record<OrderStatus, BadgeProps['variant']> = {
    pending: 'warning',
    in_progress: 'info',
    ready: 'success',
    delivered: 'gray',
    cancelled: 'danger',
  }

  return (
    <Badge variant={variantMap[status]} dot>
      {ORDER_STATUS_LABELS[status]}
    </Badge>
  )
}
