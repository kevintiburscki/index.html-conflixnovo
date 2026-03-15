'use client'

import { useState, useMemo } from 'react'
import { useOrders } from '@/lib/hooks/use-orders'
import { useToast } from '@/components/ui/toast'
import { OrderStatusBadge } from '@/components/ui/badge'
import { WhatsAppButton } from '@/components/orders/whatsapp-button'
import { ConfirmModal } from '@/components/ui/modal'
import { Order, OrderStatus, ORDER_STATUS_LABELS } from '@/types'
import { formatCurrency, formatDate, isDeliveryToday, isDeliveryTomorrow, isDeliveryOverdue } from '@/lib/utils'
import { Plus, Search, ShoppingBag, Phone, Calendar, Clock, ChevronDown, Trash2 } from 'lucide-react'
import Link from 'next/link'

const STATUS_TABS: Array<{ value: 'all' | OrderStatus; label: string }> = [
  { value: 'all', label: 'Todos' },
  { value: 'pending', label: 'Pendente' },
  { value: 'in_progress', label: 'Em Produção' },
  { value: 'ready', label: 'Pronto' },
  { value: 'delivered', label: 'Entregue' },
  { value: 'cancelled', label: 'Cancelado' },
]

export default function PedidosPage() {
  const [activeStatus, setActiveStatus] = useState<'all' | OrderStatus>('all')
  const [search, setSearch] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const { orders, loading, updateOrderStatus, deleteOrder } = useOrders(
    activeStatus !== 'all' ? activeStatus : undefined
  )
  const toast = useToast()

  const filteredOrders = useMemo(() => {
    if (!search.trim()) return orders
    return orders.filter((o) =>
      o.clientName.toLowerCase().includes(search.toLowerCase()) ||
      String(o.orderNumber).includes(search)
    )
  }, [orders, search])

  const handleStatusChange = (orderId: string, status: OrderStatus) => {
    updateOrderStatus(orderId, status)
    toast.success('Status atualizado!')
  }

  const handleDelete = () => {
    if (!deletingId) return
    deleteOrder(deletingId)
    toast.success('Pedido removido!')
    setDeletingId(null)
  }

  const getDeliveryAlert = (order: Order) => {
    if (!order.deliveryDate) return null
    if (isDeliveryOverdue(order.deliveryDate) && order.status !== 'delivered' && order.status !== 'cancelled') {
      return { text: 'Atrasado!', color: 'text-red-500' }
    }
    if (isDeliveryToday(order.deliveryDate)) return { text: 'Entrega hoje!', color: 'text-orange-500' }
    if (isDeliveryTomorrow(order.deliveryDate)) return { text: 'Entrega amanhã', color: 'text-yellow-500' }
    return null
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">{filteredOrders.length} pedidos encontrados</p>
        <Link
          href="/pedidos/novo"
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-brand-primary to-brand-secondary text-white text-sm font-medium rounded-xl hover:opacity-90 transition-all shadow-brand"
        >
          <Plus className="w-4 h-4" />
          Novo Pedido
        </Link>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
        <input
          type="text"
          placeholder="Buscar por cliente ou número do pedido..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border bg-[var(--input-bg)] border-[var(--input-border)] text-app placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
        />
      </div>

      {/* Status tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {STATUS_TABS.map((tab) => {
          const count = tab.value === 'all'
            ? orders.length
            : orders.filter((o) => o.status === tab.value).length
          return (
            <button
              key={tab.value}
              onClick={() => setActiveStatus(tab.value)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all border ${
                activeStatus === tab.value
                  ? 'bg-gradient-to-r from-brand-primary to-brand-secondary text-white border-transparent shadow-brand'
                  : 'border-app text-muted hover:border-brand-primary hover:text-primary bg-card'
              }`}
            >
              {tab.label}
              {count > 0 && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                  activeStatus === tab.value ? 'bg-white/20 text-white' : 'bg-primary-soft text-primary'
                }`}>
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Orders list */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-card border border-app rounded-2xl p-5 space-y-3">
              <div className="flex justify-between">
                <div className="w-32 h-4 skeleton rounded" />
                <div className="w-20 h-5 skeleton rounded-full" />
              </div>
              <div className="w-48 h-3 skeleton rounded" />
              <div className="w-24 h-3 skeleton rounded" />
            </div>
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <ShoppingBag className="w-12 h-12 text-muted mb-4" />
          <p className="text-app font-medium">Nenhum pedido encontrado</p>
          <p className="text-muted text-sm mt-1">
            {search ? 'Tente outros termos de busca' : 'Crie seu primeiro pedido'}
          </p>
          {!search && (
            <Link href="/pedidos/novo" className="mt-4 text-sm text-primary hover:underline">
              Criar pedido
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => {
            const alert = getDeliveryAlert(order)
            return (
              <div
                key={order.id}
                className="bg-card border border-app rounded-2xl p-5 hover:shadow-md hover:border-brand-primary/30 transition-all"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-sm font-bold text-primary">
                        #{String(order.orderNumber).padStart(3, '0')}
                      </span>
                      <OrderStatusBadge status={order.status} />
                      {alert && (
                        <span className={`text-xs font-semibold ${alert.color}`}>
                          ⚠️ {alert.text}
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-semibold text-app">{order.clientName}</h3>

                    <div className="flex flex-wrap gap-4 text-sm text-muted">
                      {order.clientPhone && (
                        <span className="flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5" />
                          {order.clientPhone}
                        </span>
                      )}
                      {order.deliveryDate && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatDate(order.deliveryDate, "dd/MM 'às' HH:mm")}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        Criado {formatDate(order.createdAt)}
                      </span>
                    </div>

                    {order.notes && (
                      <p className="text-xs text-muted bg-primary-soft px-3 py-1.5 rounded-lg">
                        📝 {order.notes}
                      </p>
                    )}
                  </div>

                  <div className="text-right flex-shrink-0">
                    <p className="text-xl font-bold text-app">{formatCurrency(order.totalValue)}</p>
                    <p className="text-xs text-muted">
                      {order.items.length} {order.items.length === 1 ? 'item' : 'itens'}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-app flex-wrap">
                  <div className="relative">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                      className="appearance-none pl-3 pr-8 py-1.5 text-xs rounded-lg border border-app bg-card text-muted hover:border-brand-primary focus:outline-none focus:border-brand-primary transition-colors cursor-pointer"
                    >
                      {(Object.entries(ORDER_STATUS_LABELS) as [OrderStatus, string][]).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-muted pointer-events-none" />
                  </div>

                  {order.clientPhone && <WhatsAppButton order={order} size="sm" />}

                  <div className="ml-auto">
                    <button
                      onClick={() => setDeletingId(order.id)}
                      className="p-1.5 rounded-lg text-muted hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <ConfirmModal
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDelete}
        title="Excluir pedido"
        description="Tem certeza que deseja excluir este pedido?"
        confirmLabel="Excluir"
        variant="danger"
      />
    </div>
  )
}
