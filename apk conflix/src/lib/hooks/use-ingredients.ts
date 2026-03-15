'use client'

import { useState, useEffect, useCallback } from 'react'
import { Ingredient } from '@/types'
import { ingredientStorage, generateId } from '@/lib/storage'

export function useIngredients() {
  const [ingredients, setIngredients] = useState<Ingredient[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(() => {
    setLoading(true)
    const data = ingredientStorage.getAll()
    setIngredients(data.sort((a, b) => a.name.localeCompare(b.name)))
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const createIngredient = (data: Omit<Ingredient, 'id'>): Ingredient => {
    const ingredient: Ingredient = { ...data, id: generateId() }
    ingredientStorage.save(ingredient)
    setIngredients((prev) =>
      [...prev, ingredient].sort((a, b) => a.name.localeCompare(b.name))
    )
    return ingredient
  }

  const updateIngredient = (id: string, data: Partial<Omit<Ingredient, 'id'>>): void => {
    const existing = ingredients.find((i) => i.id === id)
    if (!existing) return
    const updated: Ingredient = { ...existing, ...data }
    ingredientStorage.save(updated)
    setIngredients((prev) =>
      prev.map((i) => (i.id === id ? updated : i))
    )
  }

  const deleteIngredient = (id: string): void => {
    ingredientStorage.delete(id)
    setIngredients((prev) => prev.filter((i) => i.id !== id))
  }

  const toggleFavorite = (id: string): void => {
    ingredientStorage.toggleFavorite(id)
    setIngredients((prev) =>
      prev.map((i) => (i.id === id ? { ...i, isFavorite: !i.isFavorite } : i))
    )
  }

  return {
    ingredients,
    loading,
    reload: load,
    createIngredient,
    updateIngredient,
    deleteIngredient,
    toggleFavorite,
  }
}
