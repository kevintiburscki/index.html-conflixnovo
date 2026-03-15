'use client'

import { useState, useMemo, useEffect } from 'react'
import { useIngredients } from '@/lib/hooks/use-ingredients'
import { useToast } from '@/components/ui/toast'
import { Modal, ConfirmModal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { Ingredient, INGREDIENT_UNITS, INGREDIENT_CATEGORIES } from '@/types'
import { formatCurrency } from '@/lib/utils'
import { Plus, Search, Edit2, Trash2, Package, Heart } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const ingredientSchema = z.object({
  name: z.string().min(1, 'Nome obrigatório'),
  unit: z.enum(['g', 'kg', 'ml', 'l', 'un']),
  pricePerUnit: z.coerce.number().positive('Preço deve ser positivo'),
  category: z.string().optional(),
})

type IngredientFormData = z.infer<typeof ingredientSchema>

export default function IngredientsPage() {
  const { ingredients, loading, createIngredient, updateIngredient, deleteIngredient, toggleFavorite } =
    useIngredients()
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [editingIngredient, setEditingIngredient] = useState<Ingredient | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<IngredientFormData>({ resolver: zodResolver(ingredientSchema) })

  useEffect(() => {
    if (editingIngredient) {
      setValue('name', editingIngredient.name)
      setValue('unit', editingIngredient.unit)
      setValue('pricePerUnit', editingIngredient.pricePerUnit)
      setValue('category', editingIngredient.category || '')
    }
  }, [editingIngredient, setValue])

  const filteredIngredients = useMemo(() => {
    return ingredients.filter((ing) => {
      const matchesSearch = ing.name.toLowerCase().includes(search.toLowerCase())
      const matchesCategory = categoryFilter === 'all' || ing.category === categoryFilter
      const matchesFavorites = !showFavoritesOnly || ing.isFavorite
      return matchesSearch && matchesCategory && matchesFavorites
    })
  }, [ingredients, search, categoryFilter, showFavoritesOnly])

  const categories = useMemo(() => {
    return [...new Set(ingredients.map((i) => i.category).filter(Boolean))]
  }, [ingredients])

  const onSubmit = (data: IngredientFormData) => {
    if (editingIngredient) {
      updateIngredient(editingIngredient.id, {
        name: data.name,
        unit: data.unit,
        pricePerUnit: data.pricePerUnit,
        category: data.category || '',
      })
      toast.success('Ingrediente atualizado!')
      setEditingIngredient(null)
    } else {
      createIngredient({
        name: data.name,
        unit: data.unit,
        pricePerUnit: data.pricePerUnit,
        category: data.category || '',
        isFavorite: false,
      })
      toast.success('Ingrediente adicionado!')
      setAddModalOpen(false)
    }
    reset()
  }

  const handleDelete = () => {
    if (!deletingId) return
    deleteIngredient(deletingId)
    toast.success('Ingrediente removido!')
    setDeletingId(null)
  }

  const IngredientForm = () => (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-app">Nome do ingrediente *</label>
        <input
          placeholder="Ex: Farinha de Trigo"
          className="w-full px-3 py-2.5 text-sm rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
          {...register('name')}
        />
        {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-app">Unidade *</label>
          <select
            className="w-full px-3 py-2.5 text-sm rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
            {...register('unit')}
          >
            {INGREDIENT_UNITS.map((u) => (
              <option key={u.value} value={u.value}>{u.label}</option>
            ))}
          </select>
          {errors.unit && <p className="text-xs text-red-500">{errors.unit.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-app">Preço por unidade *</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm">R$</span>
            <input
              type="number"
              step="0.0001"
              min="0"
              placeholder="0,00"
              className="w-full pl-8 pr-3 py-2.5 text-sm rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
              {...register('pricePerUnit')}
            />
          </div>
          {errors.pricePerUnit && <p className="text-xs text-red-500">{errors.pricePerUnit.message}</p>}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-app">Categoria</label>
        <select
          className="w-full px-3 py-2.5 text-sm rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
          {...register('category')}
        >
          <option value="">Selecionar categoria</option>
          {INGREDIENT_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button
          type="button"
          variant="secondary"
          onClick={() => { setAddModalOpen(false); setEditingIngredient(null); reset() }}
        >
          Cancelar
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {editingIngredient ? 'Atualizar' : 'Adicionar'}
        </Button>
      </div>
    </form>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">{ingredients.length} ingredientes cadastrados</p>
        <Button onClick={() => { reset(); setAddModalOpen(true) }} icon={<Plus className="w-4 h-4" />}>
          Novo Ingrediente
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input
            type="text"
            placeholder="Buscar ingredientes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2.5 text-sm rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
        >
          <option value="all">Todas as categorias</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <button
          onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
          className={`flex items-center gap-2 px-3 py-2.5 text-sm rounded-lg border transition-all ${
            showFavoritesOnly
              ? 'bg-brand-primary text-white border-brand-primary'
              : 'bg-[var(--input-bg)] border-[var(--input-border)] text-muted hover:border-brand-primary hover:text-primary'
          }`}
        >
          <Heart className="w-4 h-4" />
          Favoritos
        </button>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-card border border-app rounded-xl p-4 space-y-3">
              <div className="w-3/4 h-4 skeleton rounded" />
              <div className="w-1/2 h-3 skeleton rounded" />
              <div className="w-2/3 h-5 skeleton rounded" />
            </div>
          ))}
        </div>
      ) : filteredIngredients.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Package className="w-12 h-12 text-muted mb-4" />
          <p className="text-app font-medium">Nenhum ingrediente encontrado</p>
          <p className="text-muted text-sm mt-1">
            {search || categoryFilter !== 'all' ? 'Tente ajustar os filtros' : 'Adicione seu primeiro ingrediente'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredIngredients.map((ingredient) => (
            <div
              key={ingredient.id}
              className="bg-card border border-app rounded-xl p-4 hover:border-brand-primary/50 hover:shadow-md transition-all group"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-app truncate">{ingredient.name}</h3>
                  {ingredient.category && (
                    <span className="text-xs text-muted">{ingredient.category}</span>
                  )}
                </div>
                <button
                  onClick={() => toggleFavorite(ingredient.id)}
                  className={`p-1 rounded-lg transition-colors flex-shrink-0 ml-2 ${
                    ingredient.isFavorite
                      ? 'text-brand-primary'
                      : 'text-muted hover:text-brand-primary opacity-0 group-hover:opacity-100'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${ingredient.isFavorite ? 'fill-current' : ''}`} />
                </button>
              </div>

              <div className="flex items-center justify-between mt-3">
                <div>
                  <p className="text-lg font-bold text-app">{formatCurrency(ingredient.pricePerUnit)}</p>
                  <p className="text-xs text-muted">por {ingredient.unit}</p>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => { setEditingIngredient(ingredient); reset() }}
                    className="p-1.5 rounded-lg hover:bg-primary-soft hover:text-primary text-muted transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setDeletingId(ingredient.id)}
                    className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500 text-muted transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={addModalOpen}
        onClose={() => { setAddModalOpen(false); reset() }}
        title="Novo Ingrediente"
        description="Adicione um ingrediente ao seu inventário"
      >
        <IngredientForm />
      </Modal>

      <Modal
        isOpen={!!editingIngredient}
        onClose={() => { setEditingIngredient(null); reset() }}
        title="Editar Ingrediente"
      >
        <IngredientForm />
      </Modal>

      <ConfirmModal
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDelete}
        title="Remover ingrediente"
        description="Tem certeza que deseja remover este ingrediente?"
        confirmLabel="Remover"
        variant="danger"
      />
    </div>
  )
}
