'use client'

import { useState } from 'react'
import { useIngredients } from '@/lib/hooks/use-ingredients'
import { useToast } from '@/components/ui/toast'
import { productStorage, generateId } from '@/lib/storage'
import { calculatePricing, formatCurrency } from '@/lib/utils'
import { IngredientUnit } from '@/types'
import { Plus, Trash2, Save, Calculator } from 'lucide-react'

interface DraftIngredient {
  ingredientId?: string
  ingredientName: string
  quantity: number
  unit: IngredientUnit
  unitCost: number
}

export function PricingCalculator() {
  const { ingredients } = useIngredients()
  const toast = useToast()

  const [productName, setProductName] = useState('')
  const [productDescription, setProductDescription] = useState('')
  const [selectedIngredients, setSelectedIngredients] = useState<DraftIngredient[]>([])
  const [productionCost, setProductionCost] = useState(0)
  const [laborCost, setLaborCost] = useState(0)
  const [additionalCosts, setAdditionalCosts] = useState(0)
  const [desiredMargin, setDesiredMargin] = useState(40)
  const [prepTime, setPrepTime] = useState(60)
  const [yieldQty, setYieldQty] = useState(1)
  const [yieldUnit, setYieldUnit] = useState('un')

  const ingredientCost = selectedIngredients.reduce(
    (sum, ing) => sum + ing.quantity * ing.unitCost,
    0
  )

  const pricing = calculatePricing(ingredientCost, productionCost, laborCost, additionalCosts, desiredMargin)

  const addIngredient = () => {
    setSelectedIngredients((prev) => [
      ...prev,
      { ingredientId: undefined, ingredientName: '', quantity: 0, unit: 'g', unitCost: 0 },
    ])
  }

  const removeIngredient = (index: number) => {
    setSelectedIngredients((prev) => prev.filter((_, i) => i !== index))
  }

  const updateIngredient = (index: number, changes: Partial<DraftIngredient>) => {
    setSelectedIngredients((prev) => {
      const updated = [...prev]
      const item = { ...updated[index], ...changes }

      if (changes.ingredientId) {
        const ing = ingredients.find((i) => i.id === changes.ingredientId)
        if (ing) {
          item.ingredientName = ing.name
          item.unit = ing.unit
          item.unitCost = ing.pricePerUnit
        }
      }

      updated[index] = item
      return updated
    })
  }

  const saveProduct = () => {
    if (!productName.trim()) {
      toast.error('Informe o nome do produto')
      return
    }

    productStorage.save({
      id: generateId(),
      name: productName,
      description: productDescription,
      ingredients: selectedIngredients
        .filter((i) => i.ingredientName && i.quantity > 0)
        .map((i) => ({
          ingredientId: i.ingredientId || '',
          ingredientName: i.ingredientName,
          quantity: i.quantity,
          unit: i.unit,
          unitCost: i.unitCost,
          totalCost: i.quantity * i.unitCost,
        })),
      productionCost,
      laborCost,
      additionalCosts,
      desiredMargin,
      prepTimeMinutes: prepTime,
      yieldQuantity: yieldQty,
      yieldUnit,
      totalCost: pricing.totalCost,
      sellingPrice: pricing.sellingPrice,
      profit: pricing.profit,
      createdAt: new Date().toISOString(),
    })

    toast.success(`Produto "${productName}" salvo!`)
    setProductName('')
    setProductDescription('')
    setSelectedIngredients([])
    setProductionCost(0)
    setLaborCost(0)
    setAdditionalCosts(0)
    setDesiredMargin(40)
  }

  return (
    <div className="grid lg:grid-cols-5 gap-6">
      {/* Formulário */}
      <div className="lg:col-span-3 space-y-6">
        {/* Info do produto */}
        <div className="bg-card border border-app rounded-2xl p-6 space-y-4">
          <h3 className="font-semibold text-app flex items-center gap-2">
            <Calculator className="w-5 h-5 text-primary" />
            Informações do Produto
          </h3>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-app">Nome do produto *</label>
              <input
                type="text"
                placeholder="Ex: Bolo de Chocolate"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-app">Descrição</label>
              <textarea
                placeholder="Descrição opcional..."
                value={productDescription}
                onChange={(e) => setProductDescription(e.target.value)}
                rows={2}
                className="w-full px-3 py-2.5 text-sm rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary resize-none"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-app">Tempo de preparo</label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    value={prepTime}
                    onChange={(e) => setPrepTime(Number(e.target.value))}
                    className="w-full px-3 py-2.5 pr-10 text-sm rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted">min</span>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-app">Rendimento</label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={yieldQty}
                  onChange={(e) => setYieldQty(Number(e.target.value))}
                  className="w-full px-3 py-2.5 text-sm rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-app">Unidade</label>
                <select
                  value={yieldUnit}
                  onChange={(e) => setYieldUnit(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                >
                  <option value="un">un</option>
                  <option value="fatia">fatia</option>
                  <option value="porção">porção</option>
                  <option value="kg">kg</option>
                  <option value="g">g</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Ingredientes */}
        <div className="bg-card border border-app rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-app">Ingredientes</h3>
            <button onClick={addIngredient} className="flex items-center gap-1.5 text-sm text-primary hover:underline">
              <Plus className="w-4 h-4" />
              Adicionar
            </button>
          </div>

          {selectedIngredients.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center border-2 border-dashed border-border rounded-xl">
              <p className="text-sm text-muted">Nenhum ingrediente adicionado</p>
              <button onClick={addIngredient} className="mt-2 text-sm text-primary hover:underline">
                Clique para adicionar
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedIngredients.map((ing, index) => (
                <div key={index} className="grid grid-cols-12 gap-2 items-start">
                  <div className="col-span-5">
                    <select
                      value={ing.ingredientId || ''}
                      onChange={(e) => {
                        if (e.target.value === '') {
                          updateIngredient(index, { ingredientId: undefined, ingredientName: '', unitCost: 0 })
                        } else {
                          updateIngredient(index, { ingredientId: e.target.value })
                        }
                      }}
                      className="w-full px-2 py-2 text-xs rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                    >
                      <option value="">Digitar manualmente</option>
                      {ingredients.map((i) => (
                        <option key={i.id} value={i.id}>{i.name}</option>
                      ))}
                    </select>
                    {!ing.ingredientId && (
                      <input
                        placeholder="Nome do ingrediente"
                        value={ing.ingredientName}
                        onChange={(e) => updateIngredient(index, { ingredientName: e.target.value })}
                        className="w-full mt-1 px-2 py-2 text-xs rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                      />
                    )}
                  </div>
                  <div className="col-span-2">
                    <input
                      type="number"
                      min="0"
                      step="0.001"
                      placeholder="Qtd"
                      value={ing.quantity || ''}
                      onChange={(e) => updateIngredient(index, { quantity: Number(e.target.value) })}
                      className="w-full px-2 py-2 text-xs rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                    />
                  </div>
                  <div className="col-span-2">
                    <select
                      value={ing.unit}
                      onChange={(e) => updateIngredient(index, { unit: e.target.value as IngredientUnit })}
                      className="w-full px-2 py-2 text-xs rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                    >
                      <option value="g">g</option>
                      <option value="kg">kg</option>
                      <option value="ml">ml</option>
                      <option value="l">l</option>
                      <option value="un">un</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <div className="relative">
                      <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-muted text-[10px]">R$</span>
                      <input
                        type="number"
                        min="0"
                        step="0.0001"
                        placeholder="Custo/un"
                        value={ing.unitCost || ''}
                        onChange={(e) => updateIngredient(index, { unitCost: Number(e.target.value) })}
                        className="w-full pl-5 pr-1 py-2 text-xs rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                      />
                    </div>
                  </div>
                  <div className="col-span-1 flex items-start pt-2">
                    <button
                      onClick={() => removeIngredient(index)}
                      className="p-1 rounded text-muted hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              <div className="flex justify-between pt-2 border-t border-app text-sm">
                <span className="text-muted">Custo total de ingredientes:</span>
                <span className="font-semibold text-app">{formatCurrency(ingredientCost)}</span>
              </div>
            </div>
          )}
        </div>

        {/* Custos adicionais */}
        <div className="bg-card border border-app rounded-2xl p-6 space-y-4">
          <h3 className="font-semibold text-app">Custos Adicionais</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Custo de produção', value: productionCost, setter: setProductionCost, hint: 'Energia, água, gás' },
              { label: 'Mão de obra', value: laborCost, setter: setLaborCost, hint: 'Valor do seu trabalho' },
              { label: 'Custos adicionais', value: additionalCosts, setter: setAdditionalCosts, hint: 'Embalagem, frete' },
            ].map(({ label, value, setter, hint }) => (
              <div key={label} className="space-y-1.5">
                <label className="text-sm font-medium text-app">{label}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm">R$</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={value || ''}
                    onChange={(e) => setter(Number(e.target.value))}
                    className="w-full pl-8 pr-3 py-2.5 text-sm rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                  />
                </div>
                <p className="text-xs text-muted">{hint}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Margem */}
        <div className="bg-card border border-app rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-app">Margem de Lucro Desejada</h3>
            <span className="text-2xl font-bold gradient-text">{desiredMargin}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="80"
            step="1"
            value={desiredMargin}
            onChange={(e) => setDesiredMargin(Number(e.target.value))}
            className="w-full accent-brand-primary"
          />
          <div className="flex justify-between text-xs text-muted">
            <span>0%</span>
            <span>40% (recomendado)</span>
            <span>80%</span>
          </div>
          <div className="flex gap-2 flex-wrap">
            {[20, 30, 40, 50, 60].map((m) => (
              <button
                key={m}
                onClick={() => setDesiredMargin(m)}
                className={`px-3 py-1 rounded-lg text-xs font-medium border transition-all ${
                  desiredMargin === m
                    ? 'bg-brand-primary text-white border-brand-primary'
                    : 'border-app text-muted hover:border-brand-primary hover:text-primary'
                }`}
              >
                {m}%
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Resultado */}
      <div className="lg:col-span-2 space-y-4">
        <div className="bg-gradient-to-br from-brand-primary to-brand-secondary rounded-2xl p-6 text-white sticky top-6">
          <h3 className="font-semibold text-white/80 text-sm mb-4 uppercase tracking-wide">
            Resumo de Precificação
          </h3>

          <div className="space-y-3 mb-6">
            {[
              { label: 'Custo de ingredientes', value: ingredientCost },
              { label: 'Custo de produção', value: productionCost },
              { label: 'Mão de obra', value: laborCost },
              { label: 'Custos adicionais', value: additionalCosts },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between items-center text-sm">
                <span className="text-white/70">{label}</span>
                <span className="text-white font-medium">{formatCurrency(value)}</span>
              </div>
            ))}
            <div className="border-t border-white/20 pt-3 flex justify-between items-center">
              <span className="text-white/80 font-medium">Custo Total</span>
              <span className="text-white font-bold text-lg">{formatCurrency(pricing.totalCost)}</span>
            </div>
          </div>

          <div className="bg-white/20 rounded-xl p-4 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-white/80 text-sm">Margem desejada</span>
              <span className="text-white font-semibold">{desiredMargin}%</span>
            </div>
            <div className="h-px bg-white/20" />
            <div className="flex justify-between items-center">
              <span className="text-white/90 font-medium">Preço sugerido</span>
              <span className="text-2xl font-bold text-white">{formatCurrency(pricing.sellingPrice)}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-white/70">Lucro estimado</span>
              <span className="text-white font-semibold">{formatCurrency(pricing.profit)}</span>
            </div>
          </div>

          <button
            onClick={saveProduct}
            disabled={!productName.trim()}
            className="w-full mt-6 py-3 px-4 bg-white text-brand-primary font-semibold rounded-xl hover:bg-white/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            Salvar como Produto
          </button>
        </div>
      </div>
    </div>
  )
}
