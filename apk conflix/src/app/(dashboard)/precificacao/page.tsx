// FILE: src/app/(dashboard)/precificacao/page.tsx
'use client'

import { ToastProvider } from '@/components/ui/toast'
import { PricingCalculator } from '@/components/pricing/pricing-calculator'

export default function PrecificacaoPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-muted text-sm">
          Calcule o preço ideal para seus produtos com base nos custos reais
        </p>
      </div>
      <PricingCalculator />
    </div>
  )
}
