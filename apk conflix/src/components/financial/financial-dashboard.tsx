'use client'

import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
} from 'recharts'
import { formatCurrency, formatDate } from '@/lib/utils'
import { FinancialSummary, ChartDataPoint } from '@/types'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { TrendingUp, TrendingDown, DollarSign, ShoppingBag, BarChart2, Percent } from 'lucide-react'

interface FinancialDashboardProps {
  summary: FinancialSummary
  chartData: ChartDataPoint[]
  loading?: boolean
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-app rounded-xl shadow-lg p-3 text-sm">
        <p className="text-muted mb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-muted">{entry.name}:</span>
            <span className="font-medium text-app">{formatCurrency(entry.value)}</span>
          </div>
        ))}
      </div>
    )
  }
  return null
}

export function FinancialDashboard({ summary, chartData, loading }: FinancialDashboardProps) {
  const metrics = [
    {
      title: 'Faturamento Total',
      value: formatCurrency(summary.totalRevenue),
      icon: <DollarSign className="w-5 h-5" />,
      color: 'text-blue-500',
      bg: 'bg-blue-100 dark:bg-blue-900/30',
    },
    {
      title: 'Custo Total',
      value: formatCurrency(summary.totalCost),
      icon: <TrendingDown className="w-5 h-5" />,
      color: 'text-red-500',
      bg: 'bg-red-100 dark:bg-red-900/30',
    },
    {
      title: 'Lucro Total',
      value: formatCurrency(summary.totalProfit),
      icon: <TrendingUp className="w-5 h-5" />,
      color: 'text-green-500',
      bg: 'bg-green-100 dark:bg-green-900/30',
    },
    {
      title: 'Margem Média',
      value: `${summary.averageMargin.toFixed(1)}%`,
      icon: <Percent className="w-5 h-5" />,
      color: 'text-purple-500',
      bg: 'bg-purple-100 dark:bg-purple-900/30',
    },
    {
      title: 'Total de Pedidos',
      value: String(summary.orderCount),
      icon: <ShoppingBag className="w-5 h-5" />,
      color: 'text-orange-500',
      bg: 'bg-orange-100 dark:bg-orange-900/30',
    },
    {
      title: 'Ticket Médio',
      value: formatCurrency(summary.averageTicket),
      icon: <BarChart2 className="w-5 h-5" />,
      color: 'text-pink-500',
      bg: 'bg-pink-100 dark:bg-pink-900/30',
    },
  ]

  const formattedChart = chartData.map((d) => ({
    ...d,
    date: formatDate(d.date, 'dd/MM'),
  }))

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-card border border-app rounded-2xl p-4 space-y-2">
              <div className="w-8 h-8 skeleton rounded-xl" />
              <div className="w-3/4 h-3 skeleton rounded" />
              <div className="w-1/2 h-5 skeleton rounded" />
            </div>
          ))}
        </div>
        <div className="bg-card border border-app rounded-2xl p-6 h-72 skeleton" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Cards de métricas */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {metrics.map(({ title, value, icon, color, bg }) => (
          <div key={title} className="bg-card border border-app rounded-2xl p-4 space-y-3">
            <div className={`w-9 h-9 rounded-xl ${bg} ${color} flex items-center justify-center`}>
              {icon}
            </div>
            <div>
              <p className="text-xs text-muted">{title}</p>
              <p className="text-lg font-bold text-app">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Gráfico de área */}
      <Card>
        <CardHeader>
          <CardTitle>Faturamento e Lucro no Período</CardTitle>
        </CardHeader>
        <CardContent>
          {formattedChart.every((d) => d.revenue === 0) ? (
            <div className="h-52 flex items-center justify-center text-muted text-sm">
              Nenhum dado no período
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={formattedChart} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E91E8C" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#E91E8C" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorPro" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22C55E" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} tickFormatter={(v) => `R$${v}`} width={55} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Area type="monotone" dataKey="revenue" name="Faturamento" stroke="#E91E8C" strokeWidth={2} fill="url(#colorRev)" dot={false} />
                <Area type="monotone" dataKey="profit" name="Lucro" stroke="#22C55E" strokeWidth={2} fill="url(#colorPro)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
