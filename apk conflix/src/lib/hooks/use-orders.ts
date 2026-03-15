'use client'

import { useState, useEffect, useCallback } from 'react'
import { Order, OrderItem, OrderStatus } from '@/types'
import { orderStorage, saleStorage, generateId } from '@/lib/storage'

export function useOrders(statusFilter?: OrderStatus | 'all') {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(() => {
    setLoading(true)
    let data = orderStorage.getAll()

    if (statusFilter && statusFilter !== 'all') {
      data = data.filter((o) => o.status === statusFilter)
    }

    // mais recentes primeiro
    data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    setOrders(data)
    setLoading(false)
  }, [statusFilter])

  useEffect(() => {
    load()
  }, [load])

  const createOrder = (
    orderData: Omit<Order, 'id' | 'orderNumber' | 'createdAt'>,
    items: Omit<OrderItem, 'id'>[]
  ): Order => {
    const orderNumber = orderStorage.nextOrderNumber()

    const fullItems: OrderItem[] = items.map((item) => ({
      ...item,
      id: generateId(),
    }))

    const order: Order = {
      ...orderData,
      id: generateId(),
      orderNumber,
      items: fullItems,
      createdAt: new Date().toISOString(),
    }

    orderStorage.save(order)

    // Registra venda no financeiro (custo estimado em 60% do total)
    const estimatedCost = order.totalValue * 0.6
    const profit = order.totalValue - estimatedCost
    const margin = order.totalValue > 0 ? (profit / order.totalValue) * 100 : 0

    saleStorage.save({
      id: generateId(),
      orderId: order.id,
      orderNumber: order.orderNumber,
      clientName: order.clientName,
      revenue: order.totalValue,
      cost: estimatedCost,
      profit,
      margin,
      saleDate: new Date().toISOString(),
    })

    load()
    return order
  }

  const updateOrderStatus = (id: string, status: OrderStatus): void => {
    orderStorage.updateStatus(id, status)
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)))
  }

  const deleteOrder = (id: string): void => {
    orderStorage.delete(id)
    setOrders((prev) => prev.filter((o) => o.id !== id))
  }

  const getOrder = (id: string): Order | undefined => {
    return orderStorage.getById(id)
  }

  return {
    orders,
    loading,
    reload: load,
    createOrder,
    updateOrderStatus,
    deleteOrder,
    getOrder,
  }
}
