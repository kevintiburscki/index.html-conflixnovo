'use client'

import { MetricCard } from '@/components/dashboard/metric-card'
import { RevenueChart } from '@/components/dashboard/revenue-chart'
import { RecentOrders } from '@/components/dashboard/recent-orders'
import { useFinancial } from '@/lib/hooks/use-financial'
import { useOrders } from '@/lib/hooks/use-orders'
import { useAppStore } from '@/stores/app-store'
import { formatCurrency } from '@/lib/utils'
import { DollarSign, TrendingUp, ShoppingBag, BarChart2, Plus, Calculator, Package } from 'lucide-react'
import Link from 'next/link'

export default function DashboardPage() {
  const { settings } = useAppStore()
  const { summary, chartData, loading: financialLoading } = useFinancial()
  const { orders, loading: ordersLoading } = useOrders()

  const greeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Bom dia'
    if (hour < 18) return 'Boa tarde'
    return 'Boa noite'
  }

  const pendingOrders = orders.filter((o) => o.status === 'pending' || o.status === 'in_progress')
  const recentOrders = orders.slice(0, 5)

  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-app">
            {greeting()}, {settings.businessName || 'Confeiteiro(a)'}! 👋
          </h2>
          <p className="text-muted text-sm mt-1">
            Aqui está o resumo do seu negócio hoje
          </p>
        </div>
        <Link
          href="/pedidos/novo"
          className="hidden md:flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-brand-primary to-brand-secondary text-white text-sm font-medium rounded-xl hover:opacity-90 transition-all shadow-brand"
        >
          <Plus className="w-4 h-4" />
          Novo Pedido
        </Link>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Faturamento (30 dias)"
          value={formatCurrency(summary.totalRevenue)}
          icon={<DollarSign className="w-5 h-5" />}
          gradient
        />
        <MetricCard
          title="Lucro (30 dias)"
          value={formatCurrency(summary.totalProfit)}
          icon={<TrendingUp className="w-5 h-5" />}
          badge={summary.averageMargin > 0 ? `${summary.averageMargin.toFixed(1)}% margem` : undefined}
        />
        <MetricCard
          title="Pedidos"
          value={String(summary.orderCount)}
          icon={<ShoppingBag className="w-5 h-5" />}
          badge={pendingOrders.length > 0 ? `${pendingOrders.length} pendentes` : undefined}
        />
        <MetricCard
          title="Ticket Médio"
          value={formatCurrency(summary.averageTicket)}
          icon={<BarChart2 className="w-5 h-5" />}
        />
      </div>

      {/* Chart + sidebar stats */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RevenueChart data={chartData} loading={financialLoading} />
        </div>

        <div className="space-y-4">
          {/* Status dos pedidos */}
          <div className="bg-card border border-app rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-app mb-4">Status dos Pedidos</h3>
            {ordersLoading ? (
              <div className="space-y-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-3 h-3 skeleton rounded-full" />
                    <div className="flex-1 h-3 skeleton rounded" />
                    <div className="w-6 h-3 skeleton rounded" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {[
                  { label: 'Pendentes', status: 'pending', color: 'bg-yellow-400' },
                  { label: 'Em Produção', status: 'in_progress', color: 'bg-blue-400' },
                  { label: 'Prontos', status: 'ready', color: 'bg-green-400' },
                  { label: 'Entregues', status: 'delivered', color: 'bg-gray-400' },
                ].map(({ label, status, color }) => {
                  const count = orders.filter((o) => o.status === status).length
                  const total = orders.length || 1
                  const pct = Math.round((count / total) * 100)
                  return (
                    <div key={status} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${color}`} />
                          <span className="text-muted">{label}</span>
                        </div>
                        <span className="font-medium text-app">{count}</span>
                      </div>
                      <div className="w-full h-1.5 bg-border rounded-full overflow-hidden">
                        <div
                          className={`h-full ${color} rounded-full transition-all duration-500`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Ações rápidas */}
          <div className="bg-card border border-app rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-app mb-4">Ações Rápidas</h3>
            <div className="grid grid-cols-2 gap-2">
              {[
                { href: '/pedidos/novo', icon: Plus, label: 'Novo Pedido' },
                { href: '/precificacao', icon: Calculator, label: 'Calcular Preço' },
                { href: '/ingredientes', icon: Package, label: 'Ingredientes' },
                { href: '/financeiro', icon: TrendingUp, label: 'Financeiro' },
              ].map(({ href, icon: Icon, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex flex-col items-center gap-2 p-3 rounded-xl border border-app hover:border-brand-primary hover:bg-primary-soft hover:text-primary text-muted transition-all text-center group"
                >
                  <Icon className="w-5 h-5 group-hover:text-primary transition-colors" />
                  <span className="text-xs font-medium leading-tight">{label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent orders */}
      <RecentOrders orders={recentOrders} loading={ordersLoading} />
    </div>
  )
}
