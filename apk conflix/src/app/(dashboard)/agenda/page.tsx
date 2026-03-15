'use client'

import { useState, useCallback } from 'react'
import { useOrders } from '@/lib/hooks/use-orders'
import { Order, OrderStatus } from '@/types'
import { formatCurrency, isDeliveryToday, isDeliveryTomorrow } from '@/lib/utils'
import { OrderStatusBadge } from '@/components/ui/badge'
import { Modal } from '@/components/ui/modal'
import { Calendar, Clock, AlertCircle } from 'lucide-react'
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  isSameDay, isSameMonth, startOfWeek, endOfWeek, addMonths, subMonths
} from 'date-fns'
import { ptBR } from 'date-fns/locale'

const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: 'bg-yellow-400/80 hover:bg-yellow-400',
  in_progress: 'bg-blue-400/80 hover:bg-blue-400',
  ready: 'bg-green-400/80 hover:bg-green-400',
  delivered: 'bg-gray-400/80 hover:bg-gray-400',
  cancelled: 'bg-red-400/80 hover:bg-red-400',
}

export default function AgendaPage() {
  const { orders, loading } = useOrders()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  const ordersWithDelivery = orders.filter((o) => o.deliveryDate)

  const todayOrders = ordersWithDelivery.filter(
    (o) => isDeliveryToday(o.deliveryDate) && o.status !== 'delivered' && o.status !== 'cancelled'
  )
  const tomorrowOrders = ordersWithDelivery.filter(
    (o) => isDeliveryTomorrow(o.deliveryDate) && o.status !== 'delivered' && o.status !== 'cancelled'
  )

  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const calendarStart = startOfWeek(monthStart, { locale: ptBR })
  const calendarEnd = endOfWeek(monthEnd, { locale: ptBR })
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd })

  const getOrdersForDay = useCallback(
    (day: Date) =>
      ordersWithDelivery.filter(
        (o) => o.deliveryDate && isSameDay(new Date(o.deliveryDate), day)
      ),
    [ordersWithDelivery]
  )

  return (
    <div className="space-y-6">
      {/* Alertas */}
      {(todayOrders.length > 0 || tomorrowOrders.length > 0) && (
        <div className="grid sm:grid-cols-2 gap-4">
          {todayOrders.length > 0 && (
            <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-2xl p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-orange-700 dark:text-orange-400">
                  {todayOrders.length} {todayOrders.length === 1 ? 'entrega' : 'entregas'} hoje!
                </p>
                <p className="text-xs text-orange-600 dark:text-orange-500 mt-0.5">
                  {todayOrders.map((o) => o.clientName).join(', ')}
                </p>
              </div>
            </div>
          )}
          {tomorrowOrders.length > 0 && (
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-2xl p-4 flex items-start gap-3">
              <Clock className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-yellow-700 dark:text-yellow-400">
                  {tomorrowOrders.length} {tomorrowOrders.length === 1 ? 'entrega' : 'entregas'} amanhã
                </p>
                <p className="text-xs text-yellow-600 dark:text-yellow-500 mt-0.5">
                  {tomorrowOrders.map((o) => o.clientName).join(', ')}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Calendário */}
      <div className="bg-card border border-app rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-app">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setCurrentDate(subMonths(currentDate, 1))}
              className="p-1.5 rounded-lg hover:bg-primary-soft text-muted hover:text-primary transition-colors"
            >
              ←
            </button>
            <h2 className="text-base font-semibold text-app capitalize">
              {format(currentDate, 'MMMM yyyy', { locale: ptBR })}
            </h2>
            <button
              onClick={() => setCurrentDate(addMonths(currentDate, 1))}
              className="p-1.5 rounded-lg hover:bg-primary-soft text-muted hover:text-primary transition-colors"
            >
              →
            </button>
          </div>
          <button
            onClick={() => setCurrentDate(new Date())}
            className="px-3 py-1.5 text-sm border border-app rounded-lg text-muted hover:border-brand-primary hover:text-primary transition-colors"
          >
            Hoje
          </button>
        </div>

        <div className="grid grid-cols-7 border-b border-app">
          {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((day) => (
            <div key={day} className="py-2 text-center text-xs font-medium text-muted">
              {day}
            </div>
          ))}
        </div>

        {loading ? (
          <div className="h-96 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-brand-primary/30 border-t-brand-primary rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-7">
            {calendarDays.map((day, index) => {
              const dayOrders = getOrdersForDay(day)
              const isToday = isSameDay(day, new Date())
              const isCurrentMonth = isSameMonth(day, currentDate)

              return (
                <div
                  key={index}
                  className={`min-h-[90px] p-2 border-b border-r border-app last:border-r-0 ${
                    !isCurrentMonth ? 'opacity-40' : ''
                  } ${isToday ? 'bg-primary-soft' : ''}`}
                >
                  <span className={`text-xs font-medium ${
                    isToday
                      ? 'w-6 h-6 flex items-center justify-center rounded-full bg-brand-primary text-white'
                      : 'text-muted'
                  }`}>
                    {format(day, 'd')}
                  </span>

                  <div className="mt-1 space-y-1">
                    {dayOrders.slice(0, 2).map((order) => (
                      <button
                        key={order.id}
                        onClick={() => setSelectedOrder(order)}
                        className={`w-full text-left px-1.5 py-0.5 rounded text-[10px] font-medium text-white truncate ${STATUS_COLORS[order.status]} transition-colors`}
                      >
                        {order.clientName}
                      </button>
                    ))}
                    {dayOrders.length > 2 && (
                      <span className="text-[10px] text-muted pl-1">+{dayOrders.length - 2} mais</span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Legenda */}
      <div className="flex flex-wrap gap-4">
        {[
          { color: 'bg-yellow-400', label: 'Pendente' },
          { color: 'bg-blue-400', label: 'Em Produção' },
          { color: 'bg-green-400', label: 'Pronto' },
          { color: 'bg-gray-400', label: 'Entregue' },
          { color: 'bg-red-400', label: 'Cancelado' },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-2">
            <span className={`w-3 h-3 rounded ${color}`} />
            <span className="text-xs text-muted">{label}</span>
          </div>
        ))}
      </div>

      {/* Próximas entregas */}
      <div className="bg-card border border-app rounded-2xl">
        <div className="px-6 py-4 border-b border-app">
          <h3 className="font-semibold text-app">Próximas Entregas</h3>
        </div>
        <div className="divide-y divide-[var(--border)]">
          {ordersWithDelivery
            .filter((o) => o.status !== 'delivered' && o.status !== 'cancelled')
            .sort((a, b) => new Date(a.deliveryDate!).getTime() - new Date(b.deliveryDate!).getTime())
            .slice(0, 10)
            .map((order) => (
              <button
                key={order.id}
                onClick={() => setSelectedOrder(order)}
                className="w-full flex items-center gap-4 px-6 py-3 hover:bg-primary-soft transition-colors text-left"
              >
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${STATUS_COLORS[order.status].split(' ')[0]}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-app truncate">{order.clientName}</p>
                  <p className="text-xs text-muted">
                    {format(new Date(order.deliveryDate!), "dd/MM 'às' HH:mm", { locale: ptBR })}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-semibold text-app">{formatCurrency(order.totalValue)}</p>
                  <OrderStatusBadge status={order.status} />
                </div>
              </button>
            ))}
          {ordersWithDelivery.filter((o) => o.status !== 'delivered' && o.status !== 'cancelled').length === 0 && (
            <div className="py-8 text-center text-muted text-sm">
              <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
              Nenhuma entrega pendente
            </div>
          )}
        </div>
      </div>

      {/* Modal de detalhe */}
      <Modal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Pedido #${String(selectedOrder.orderNumber).padStart(3, '0')}` : ''}
        size="md"
      >
        {selectedOrder && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-lg font-semibold text-app">{selectedOrder.clientName}</p>
              <OrderStatusBadge status={selectedOrder.status} />
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              {selectedOrder.clientPhone && (
                <div>
                  <p className="text-muted text-xs">Telefone</p>
                  <p className="text-app font-medium">{selectedOrder.clientPhone}</p>
                </div>
              )}
              {selectedOrder.deliveryDate && (
                <div>
                  <p className="text-muted text-xs">Entrega</p>
                  <p className="text-app font-medium">
                    {format(new Date(selectedOrder.deliveryDate), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                  </p>
                </div>
              )}
              <div>
                <p className="text-muted text-xs">Total</p>
                <p className="text-app font-bold text-lg gradient-text">{formatCurrency(selectedOrder.totalValue)}</p>
              </div>
            </div>

            {selectedOrder.notes && (
              <div className="bg-primary-soft rounded-xl p-3">
                <p className="text-xs text-muted mb-1">Observações</p>
                <p className="text-sm text-app">{selectedOrder.notes}</p>
              </div>
            )}

            {selectedOrder.items.length > 0 && (
              <div>
                <p className="text-xs text-muted mb-2">Itens do pedido</p>
                <div className="space-y-2">
                  {selectedOrder.items.map((item, i) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span className="text-muted">
                        {item.fractionDescription || `${item.quantity}x`} {item.productName}
                      </span>
                      <span className="font-medium text-app">{formatCurrency(item.totalPrice)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
