// FILE: src/app/(dashboard)/pedidos/novo/page.tsx
'use client'

import { OrderForm } from '@/components/orders/order-form'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function NovoPedidoPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/pedidos"
          className="p-2 rounded-lg hover:bg-primary-soft text-muted hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <p className="text-sm text-muted">Preencha os dados abaixo para criar um novo pedido</p>
        </div>
      </div>
      <OrderForm />
    </div>
  )
}
