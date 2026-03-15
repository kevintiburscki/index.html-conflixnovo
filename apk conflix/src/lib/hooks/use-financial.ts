'use client'

import { useState, useEffect, useCallback } from 'react'
import { Sale, FinancialSummary, ChartDataPoint } from '@/types'
import { saleStorage } from '@/lib/storage'
import { format, eachDayOfInterval, startOfDay, endOfDay, subDays } from 'date-fns'

interface UseFinancialOptions {
  startDate?: Date
  endDate?: Date
}

export function useFinancial({ startDate, endDate }: UseFinancialOptions = {}) {
  const [sales, setSales] = useState<Sale[]>([])
  const [summary, setSummary] = useState<FinancialSummary>({
    totalRevenue: 0,
    totalProfit: 0,
    totalCost: 0,
    orderCount: 0,
    averageTicket: 0,
    averageMargin: 0,
  })
  const [chartData, setChartData] = useState<ChartDataPoint[]>([])
  const [loading, setLoading] = useState(true)

  // Usa timestamps (número) como dependência para evitar loop infinito com objetos Date
  const startTs = startDate?.getTime()
  const endTs = endDate?.getTime()

  const load = useCallback(() => {
    setLoading(true)

    const start = startTs ? new Date(startTs) : subDays(new Date(), 30)
    const end = endTs ? new Date(endTs) : new Date()

    const data = saleStorage.getByPeriod(startOfDay(start), endOfDay(end))
    const sorted = [...data].sort(
      (a, b) => new Date(b.saleDate).getTime() - new Date(a.saleDate).getTime()
    )
    setSales(sorted)

    // Resumo financeiro
    const totalRevenue = data.reduce((sum, s) => sum + s.revenue, 0)
    const totalProfit = data.reduce((sum, s) => sum + s.profit, 0)
    const totalCost = data.reduce((sum, s) => sum + s.cost, 0)
    const orderCount = data.length
    const averageTicket = orderCount > 0 ? totalRevenue / orderCount : 0
    const averageMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0

    setSummary({ totalRevenue, totalProfit, totalCost, orderCount, averageTicket, averageMargin })

    // Dados do gráfico por dia
    const days = eachDayOfInterval({ start, end })
    const dailyMap = new Map<string, { revenue: number; profit: number }>()

    data.forEach((sale) => {
      const day = format(new Date(sale.saleDate), 'yyyy-MM-dd')
      const existing = dailyMap.get(day) || { revenue: 0, profit: 0 }
      dailyMap.set(day, {
        revenue: existing.revenue + sale.revenue,
        profit: existing.profit + sale.profit,
      })
    })

    const chart: ChartDataPoint[] = days.map((day) => {
      const key = format(day, 'yyyy-MM-dd')
      const entry = dailyMap.get(key) || { revenue: 0, profit: 0 }
      return { date: key, ...entry }
    })

    setChartData(chart)
    setLoading(false)
  }, [startTs, endTs]) // timestamps são primitivos — comparação estável

  useEffect(() => {
    load()
  }, [load])

  return {
    sales,
    summary,
    chartData,
    loading,
    reload: load,
  }
}
