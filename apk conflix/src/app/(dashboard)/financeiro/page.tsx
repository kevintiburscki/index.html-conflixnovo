'use client'

import { useState, useMemo } from 'react'
import { useFinancial } from '@/lib/hooks/use-financial'
import { FinancialDashboard } from '@/components/financial/financial-dashboard'
import { formatCurrency, formatDate } from '@/lib/utils'
import { subDays } from 'date-fns'
import { Download } from 'lucide-react'

type PeriodFilter = '7' | '30' | '90' | 'custom'

export default function FinanceiroPage() {
  const [period, setPeriod] = useState<PeriodFilter>('30')
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')

  const dateRange = useMemo(() => {
    const end = new Date()
    if (period === 'custom' && customStart && customEnd) {
      return { startDate: new Date(customStart), endDate: new Date(customEnd) }
    }
    return { startDate: subDays(end, Number(period)), endDate: end }
  }, [period, customStart, customEnd])

  const { summary, chartData, sales, loading } = useFinancial(dateRange)

  const exportCSV = () => {
    const headers = ['Data', 'Pedido', 'Cliente', 'Faturamento', 'Custo', 'Lucro', 'Margem']
    const rows = sales.map((s) => [
      formatDate(s.saleDate),
      `#${String(s.orderNumber).padStart(3, '0')}`,
      s.clientName,
      s.revenue.toFixed(2),
      s.cost.toFixed(2),
      s.profit.toFixed(2),
      `${s.margin.toFixed(1)}%`,
    ])

    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n')
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `financeiro-conflix-${formatDate(new Date(), 'yyyy-MM-dd')}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Filtros */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {[
            { value: '7', label: '7 dias' },
            { value: '30', label: '30 dias' },
            { value: '90', label: '90 dias' },
            { value: 'custom', label: 'Personalizado' },
          ].map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setPeriod(value as PeriodFilter)}
              className={`px-4 py-2 text-sm font-medium rounded-xl border transition-all ${
                period === value
                  ? 'bg-gradient-to-r from-brand-primary to-brand-secondary text-white border-transparent shadow-brand'
                  : 'border-app text-muted hover:border-brand-primary hover:text-primary bg-card'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          onClick={exportCSV}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium border border-app rounded-xl text-muted hover:border-brand-primary hover:text-primary bg-card transition-all"
        >
          <Download className="w-4 h-4" />
          Exportar CSV
        </button>
      </div>

      {/* Período personalizado */}
      {period === 'custom' && (
        <div className="flex items-center gap-3">
          <input
            type="date"
            value={customStart}
            onChange={(e) => setCustomStart(e.target.value)}
            className="px-3 py-2.5 text-sm rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
          />
          <span className="text-muted text-sm">até</span>
          <input
            type="date"
            value={customEnd}
            onChange={(e) => setCustomEnd(e.target.value)}
            className="px-3 py-2.5 text-sm rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
          />
        </div>
      )}

      {/* Dashboard */}
      <FinancialDashboard summary={summary} chartData={chartData} loading={loading} />

      {/* Tabela de vendas */}
      <div className="bg-card border border-app rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-app flex items-center justify-between">
          <h3 className="font-semibold text-app">Histórico de Vendas</h3>
          <span className="text-sm text-muted">{sales.length} registros</span>
        </div>

        {loading ? (
          <div className="divide-y divide-[var(--border)]">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-6 py-4">
                <div className="w-16 h-3 skeleton rounded" />
                <div className="flex-1 h-3 skeleton rounded" />
                <div className="w-20 h-3 skeleton rounded" />
                <div className="w-20 h-3 skeleton rounded" />
                <div className="w-20 h-3 skeleton rounded" />
              </div>
            ))}
          </div>
        ) : sales.length === 0 ? (
          <div className="py-12 text-center text-muted text-sm">
            Nenhuma venda no período selecionado
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-app bg-[var(--bg)]">
                  <th className="text-left text-xs font-medium text-muted px-6 py-3">Data</th>
                  <th className="text-left text-xs font-medium text-muted px-4 py-3">Pedido</th>
                  <th className="text-left text-xs font-medium text-muted px-4 py-3">Cliente</th>
                  <th className="text-right text-xs font-medium text-muted px-4 py-3">Faturamento</th>
                  <th className="text-right text-xs font-medium text-muted px-4 py-3">Custo</th>
                  <th className="text-right text-xs font-medium text-muted px-4 py-3">Lucro</th>
                  <th className="text-right text-xs font-medium text-muted px-6 py-3">Margem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {sales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-primary-soft transition-colors">
                    <td className="px-6 py-3 text-sm text-muted">{formatDate(sale.saleDate)}</td>
                    <td className="px-4 py-3 text-sm text-app font-medium">
                      #{String(sale.orderNumber).padStart(3, '0')}
                    </td>
                    <td className="px-4 py-3 text-sm text-app">{sale.clientName}</td>
                    <td className="px-4 py-3 text-sm text-right font-medium text-app">
                      {formatCurrency(sale.revenue)}
                    </td>
                    <td className="px-4 py-3 text-sm text-right text-red-500">
                      {formatCurrency(sale.cost)}
                    </td>
                    <td className="px-4 py-3 text-sm text-right">
                      <span className={sale.profit >= 0 ? 'text-green-500' : 'text-red-500'}>
                        {sale.profit >= 0 ? '+' : ''}{formatCurrency(sale.profit)}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-sm text-right">
                      <span className={`font-medium ${
                        sale.margin >= 30 ? 'text-green-500' : sale.margin >= 15 ? 'text-yellow-500' : 'text-red-500'
                      }`}>
                        {sale.margin.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
