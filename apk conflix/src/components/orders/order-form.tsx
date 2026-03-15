'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from 'next/navigation'
import { useOrders } from '@/lib/hooks/use-orders'
import { useToast } from '@/components/ui/toast'
import { OrderItem } from '@/types'
import { productStorage } from '@/lib/storage'
import { formatCurrency } from '@/lib/utils'
import { Plus, Trash2, User, Phone, CalendarIcon, MessageSquare, Package } from 'lucide-react'

const orderSchema = z.object({
  clientName: z.string().min(1, 'Nome do cliente obrigatório'),
  clientPhone: z.string().optional(),
  deliveryDate: z.string().optional(),
  notes: z.string().optional(),
})

type OrderFormData = z.infer<typeof orderSchema>

interface LocalProduct {
  id: string
  name: string
  sellingPrice: number
}

interface DraftItem {
  productId?: string
  productName: string
  quantity: number
  unitPrice: number
  isFractional: boolean
  fractionDescription: string
  totalPrice: number
}

export function OrderForm() {
  const router = useRouter()
  const { createOrder } = useOrders()
  const toast = useToast()
  const [products, setProducts] = useState<LocalProduct[]>([])
  const [items, setItems] = useState<DraftItem[]>([])
  const [submitting, setSubmitting] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<OrderFormData>({
    resolver: zodResolver(orderSchema),
  })

  useEffect(() => {
    const saved = productStorage.getAll()
    setProducts(saved.map((p) => ({ id: p.id, name: p.name, sellingPrice: p.sellingPrice })))
  }, [])

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { productId: undefined, productName: '', quantity: 1, unitPrice: 0, isFractional: false, fractionDescription: '', totalPrice: 0 },
    ])
  }

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index))
  }

  const updateItem = (index: number, changes: Partial<DraftItem>) => {
    setItems((prev) => {
      const updated = [...prev]
      const item = { ...updated[index], ...changes }

      // Se selecionou um produto, preenche nome e preço
      if (changes.productId) {
        const product = products.find((p) => p.id === changes.productId)
        if (product) {
          item.productName = product.name
          item.unitPrice = product.sellingPrice
        }
      }

      item.totalPrice = item.quantity * item.unitPrice
      updated[index] = item
      return updated
    })
  }

  const totalValue = items.reduce((sum, item) => sum + item.totalPrice, 0)

  const onSubmit = (data: OrderFormData) => {
    if (items.length === 0) {
      toast.error('Adicione pelo menos um item ao pedido')
      return
    }
    if (items.some((item) => !item.productName || item.unitPrice <= 0)) {
      toast.error('Preencha todos os itens corretamente')
      return
    }

    setSubmitting(true)

    const orderItems: Omit<OrderItem, 'id'>[] = items.map((item) => ({
      productId: item.productId,
      productName: item.productName,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      totalPrice: item.totalPrice,
      isFractional: item.isFractional,
      fractionDescription: item.fractionDescription || undefined,
    }))

    const order = createOrder(
      {
        clientName: data.clientName,
        clientPhone: data.clientPhone || undefined,
        deliveryDate: data.deliveryDate || undefined,
        notes: data.notes || undefined,
        totalValue,
        status: 'pending',
        items: [],
      },
      orderItems
    )

    toast.success(`Pedido #${order.orderNumber} criado com sucesso!`)
    router.push('/pedidos')
    setSubmitting(false)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        {/* Dados do cliente */}
        <div className="bg-card border border-app rounded-2xl p-6 space-y-4">
          <h3 className="font-semibold text-app flex items-center gap-2">
            <User className="w-5 h-5 text-primary" />
            Dados do Cliente
          </h3>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-app">Nome do cliente *</label>
              <input
                placeholder="Ex: Maria Silva"
                className="w-full px-3 py-2.5 text-sm rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
                {...register('clientName')}
              />
              {errors.clientName && <p className="text-xs text-red-500">{errors.clientName.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-app">WhatsApp / Telefone</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <input
                  type="tel"
                  placeholder="(11) 99999-9999"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
                  {...register('clientPhone')}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-app">Data de entrega</label>
              <div className="relative">
                <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <input
                  type="datetime-local"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
                  {...register('deliveryDate')}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-app">Observações</label>
              <div className="relative">
                <MessageSquare className="absolute left-3 top-3 w-4 h-4 text-muted" />
                <textarea
                  placeholder="Instruções especiais, alergias, etc."
                  rows={3}
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary resize-none"
                  {...register('notes')}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Resumo */}
        <div className="bg-card border border-app rounded-2xl p-6 space-y-4">
          <h3 className="font-semibold text-app">Resumo do Pedido</h3>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted">Itens</span>
              <span className="text-app font-medium">{items.length}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted">Quantidade total</span>
              <span className="text-app font-medium">
                {items.reduce((sum, i) => sum + i.quantity, 0)}
              </span>
            </div>
            <div className="h-px bg-border" />
            <div className="flex justify-between">
              <span className="font-semibold text-app">Total</span>
              <span className="text-2xl font-bold gradient-text">{formatCurrency(totalValue)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || items.length === 0}
            className="w-full py-3 px-4 bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-semibold rounded-xl hover:opacity-90 transition-all shadow-brand disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-4"
          >
            {submitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Criando pedido...
              </>
            ) : (
              'Criar Pedido'
            )}
          </button>
        </div>
      </div>

      {/* Itens do pedido */}
      <div className="bg-card border border-app rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-app flex items-center gap-2">
            <Package className="w-5 h-5 text-primary" />
            Itens do Pedido
          </h3>
          <button
            type="button"
            onClick={addItem}
            className="flex items-center gap-1.5 text-sm text-primary hover:underline"
          >
            <Plus className="w-4 h-4" />
            Adicionar item
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center border-2 border-dashed border-border rounded-xl">
            <Package className="w-10 h-10 text-muted mb-3" />
            <p className="text-sm text-muted">Nenhum item adicionado</p>
            <button type="button" onClick={addItem} className="mt-2 text-sm text-primary hover:underline">
              Adicionar primeiro item
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="hidden md:grid grid-cols-12 gap-2 text-xs font-medium text-muted px-1">
              <span className="col-span-4">Produto</span>
              <span className="col-span-2">Qtd</span>
              <span className="col-span-2">Preço unit.</span>
              <span className="col-span-2">Fracionado</span>
              <span className="col-span-1">Total</span>
              <span className="col-span-1"></span>
            </div>

            {items.map((item, index) => (
              <div
                key={index}
                className="border border-app rounded-xl p-4 space-y-3 md:space-y-0 md:grid md:grid-cols-12 md:gap-2 md:items-start"
              >
                {/* Produto */}
                <div className="md:col-span-4 space-y-2">
                  <select
                    value={item.productId || ''}
                    onChange={(e) => {
                      if (e.target.value === '') {
                        updateItem(index, { productId: undefined, productName: '', unitPrice: 0 })
                      } else {
                        updateItem(index, { productId: e.target.value })
                      }
                    }}
                    className="w-full px-3 py-2 text-sm rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                  >
                    <option value="">Digitar manualmente</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                  {!item.productId && (
                    <input
                      placeholder="Nome do produto"
                      value={item.productName}
                      onChange={(e) => updateItem(index, { productName: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                    />
                  )}
                </div>

                {/* Quantidade */}
                <div className="md:col-span-2">
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={item.quantity}
                    onChange={(e) => updateItem(index, { quantity: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                  />
                </div>

                {/* Preço unit */}
                <div className="md:col-span-2">
                  <div className="relative">
                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted text-xs">R$</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.unitPrice || ''}
                      onChange={(e) => updateItem(index, { unitPrice: Number(e.target.value) })}
                      className="w-full pl-7 pr-2 py-2 text-sm rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                    />
                  </div>
                </div>

                {/* Fracionado */}
                <div className="md:col-span-2 space-y-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.isFractional}
                      onChange={(e) => updateItem(index, { isFractional: e.target.checked })}
                      className="w-4 h-4 rounded accent-brand-primary"
                    />
                    <span className="text-xs text-muted">Fracionado</span>
                  </label>
                  {item.isFractional && (
                    <input
                      placeholder="Ex: 1 fatia, 1/2 un"
                      value={item.fractionDescription}
                      onChange={(e) => updateItem(index, { fractionDescription: e.target.value })}
                      className="w-full px-2 py-1.5 text-xs rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                    />
                  )}
                </div>

                {/* Total */}
                <div className="md:col-span-1 flex items-start pt-2">
                  <span className="text-sm font-semibold text-app">
                    {formatCurrency(item.totalPrice)}
                  </span>
                </div>

                {/* Remover */}
                <div className="md:col-span-1 flex items-start pt-1.5">
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    className="p-1.5 rounded-lg text-muted hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            <div className="flex justify-between items-center pt-3 border-t border-app">
              <span className="text-sm font-medium text-muted">Total do pedido</span>
              <span className="text-xl font-bold gradient-text">{formatCurrency(totalValue)}</span>
            </div>
          </div>
        )}
      </div>
    </form>
  )
}
