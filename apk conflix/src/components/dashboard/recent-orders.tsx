// FILE: src/components/dashboard/recent-orders.tsx
'use client'

import { Order } from '@/types'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { OrderStatusBadge } from '@/components/ui/badge'
import { formatCurrency, formatDate } from '@/lib/utils'
import Link from 'next/link'
import { ArrowRight, Package } from 'lucide-react'

interface RecentOrdersProps {
  orders: Order[]
  loading?: boolean
}

export function RecentOrders({ orders, loading = false }: RecentOrdersProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Pedidos Recentes</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-6 py-4 border-b border-app last:border-0">
              <div className="w-10 h-10 skeleton rounded-lg" />
              <div className="flex-1 space-y-2">
                <div className="w-32 h-3 skeleton rounded" />
                <div className="w-20 h-2 skeleton rounded" />
              </div>
              <div className="w-16 h-5 skeleton rounded-full" />
              <div className="w-20 h-3 skeleton rounded" />
            </div>
          ))}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pedidos Recentes</CardTitle>
        <Link
          href="/pedidos"
          className="flex items-center gap-1 text-sm text-primary hover:underline"
        >
          Ver todos
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </CardHeader>
      <CardContent className="p-0">
        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Package className="w-10 h-10 text-muted mb-3" />
            <p className="text-muted text-sm">Nenhum pedido ainda</p>
            <Link
              href="/pedidos/novo"
              className="mt-3 text-sm text-primary hover:underline"
            >
              Criar primeiro pedido
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {orders.map((order) => (
              <Link
                key={order.id}
                href={`/pedidos`}
                className="flex items-center gap-4 px-6 py-4 hover:bg-primary-soft transition-colors group"
              >
                {/* Order number */}
                <div className="w-10 h-10 rounded-lg bg-primary-soft flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-bold text-primary">#{order.orderNumber}</span>
                </div>

                {/* Client + date */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-app truncate">{order.clientName}</p>
                  <p className="text-xs text-muted">
                    {order.deliveryDate
                      ? `Entrega: ${formatDate(order.deliveryDate)}`
                      : `Criado em ${formatDate(order.createdAt)}`}
                  </p>
                </div>

                {/* Status */}
                <OrderStatusBadge status={order.status} />

                {/* Value */}
                <span className="text-sm font-semibold text-app flex-shrink-0">
                  {formatCurrency(order.totalValue)}
                </span>

                <ArrowRight className="w-4 h-4 text-muted opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
