import { Ingredient, Product, Order, Sale } from '@/types'

// Chaves do localStorage
const KEYS = {
  ingredients: 'conflix:ingredients',
  products: 'conflix:products',
  orders: 'conflix:orders',
  sales: 'conflix:sales',
  settings: 'conflix:settings',
  orderCounter: 'conflix:order_counter',
}

// Lê do localStorage com fallback para array vazio
function getList<T>(key: string): T[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

// Salva no localStorage
function setList<T>(key: string, data: T[]): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(key, JSON.stringify(data))
}

// Gera ID único simples
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

// ─── INGREDIENTES ────────────────────────────────────────────────────────────

export const ingredientStorage = {
  getAll(): Ingredient[] {
    return getList<Ingredient>(KEYS.ingredients)
  },

  save(ingredient: Ingredient): void {
    const list = this.getAll()
    const index = list.findIndex((i) => i.id === ingredient.id)
    if (index >= 0) {
      list[index] = ingredient
    } else {
      list.push(ingredient)
    }
    setList(KEYS.ingredients, list)
  },

  delete(id: string): void {
    const list = this.getAll().filter((i) => i.id !== id)
    setList(KEYS.ingredients, list)
  },

  toggleFavorite(id: string): void {
    const list = this.getAll()
    const index = list.findIndex((i) => i.id === id)
    if (index >= 0) {
      list[index].isFavorite = !list[index].isFavorite
      setList(KEYS.ingredients, list)
    }
  },

  // Semeia ingredientes padrão na primeira vez
  seedDefaults(): void {
    if (this.getAll().length > 0) return
    const defaults: Ingredient[] = [
      { id: generateId(), name: 'Farinha de Trigo', unit: 'kg', pricePerUnit: 5.5, category: 'Farináceos', isFavorite: true },
      { id: generateId(), name: 'Açúcar Refinado', unit: 'kg', pricePerUnit: 4.2, category: 'Açúcares', isFavorite: true },
      { id: generateId(), name: 'Manteiga', unit: 'kg', pricePerUnit: 38.0, category: 'Laticínios', isFavorite: true },
      { id: generateId(), name: 'Ovos', unit: 'un', pricePerUnit: 0.85, category: 'Ovos', isFavorite: true },
      { id: generateId(), name: 'Leite Integral', unit: 'l', pricePerUnit: 5.0, category: 'Laticínios', isFavorite: false },
      { id: generateId(), name: 'Leite Condensado', unit: 'un', pricePerUnit: 6.5, category: 'Laticínios', isFavorite: true },
      { id: generateId(), name: 'Creme de Leite', unit: 'un', pricePerUnit: 4.8, category: 'Laticínios', isFavorite: true },
      { id: generateId(), name: 'Chocolate em Pó 50%', unit: 'kg', pricePerUnit: 28.0, category: 'Chocolates', isFavorite: true },
      { id: generateId(), name: 'Chocolate Meio Amargo', unit: 'kg', pricePerUnit: 45.0, category: 'Chocolates', isFavorite: false },
      { id: generateId(), name: 'Fermento em Pó', unit: 'kg', pricePerUnit: 22.0, category: 'Farináceos', isFavorite: false },
      { id: generateId(), name: 'Sal', unit: 'kg', pricePerUnit: 2.0, category: 'Temperos', isFavorite: false },
      { id: generateId(), name: 'Baunilha', unit: 'un', pricePerUnit: 3.5, category: 'Aromatizantes', isFavorite: false },
      { id: generateId(), name: 'Amido de Milho', unit: 'kg', pricePerUnit: 8.0, category: 'Farináceos', isFavorite: false },
      { id: generateId(), name: 'Açúcar de Confeiteiro', unit: 'kg', pricePerUnit: 6.0, category: 'Açúcares', isFavorite: false },
      { id: generateId(), name: 'Coco Ralado', unit: 'kg', pricePerUnit: 18.0, category: 'Outros', isFavorite: false },
    ]
    setList(KEYS.ingredients, defaults)
  },
}

// ─── PRODUTOS ────────────────────────────────────────────────────────────────

export const productStorage = {
  getAll(): Product[] {
    return getList<Product>(KEYS.products)
  },

  save(product: Product): void {
    const list = this.getAll()
    const index = list.findIndex((p) => p.id === product.id)
    if (index >= 0) {
      list[index] = product
    } else {
      list.push(product)
    }
    setList(KEYS.products, list)
  },

  delete(id: string): void {
    const list = this.getAll().filter((p) => p.id !== id)
    setList(KEYS.products, list)
  },
}

// ─── PEDIDOS ─────────────────────────────────────────────────────────────────

export const orderStorage = {
  getAll(): Order[] {
    return getList<Order>(KEYS.orders)
  },

  getById(id: string): Order | undefined {
    return this.getAll().find((o) => o.id === id)
  },

  nextOrderNumber(): number {
    const current = parseInt(localStorage.getItem(KEYS.orderCounter) || '0', 10)
    const next = current + 1
    localStorage.setItem(KEYS.orderCounter, String(next))
    return next
  },

  save(order: Order): void {
    const list = this.getAll()
    const index = list.findIndex((o) => o.id === order.id)
    if (index >= 0) {
      list[index] = order
    } else {
      list.push(order)
    }
    setList(KEYS.orders, list)
  },

  updateStatus(id: string, status: Order['status']): void {
    const list = this.getAll()
    const index = list.findIndex((o) => o.id === id)
    if (index >= 0) {
      list[index].status = status
      setList(KEYS.orders, list)
    }
  },

  delete(id: string): void {
    const list = this.getAll().filter((o) => o.id !== id)
    setList(KEYS.orders, list)
  },
}

// ─── VENDAS / FINANCEIRO ──────────────────────────────────────────────────────

export const saleStorage = {
  getAll(): Sale[] {
    return getList<Sale>(KEYS.sales)
  },

  save(sale: Sale): void {
    const list = this.getAll()
    list.push(sale)
    setList(KEYS.sales, list)
  },

  getByPeriod(from: Date, to: Date): Sale[] {
    return this.getAll().filter((s) => {
      const d = new Date(s.saleDate)
      return d >= from && d <= to
    })
  },
}

// ─── CONFIGURAÇÕES ────────────────────────────────────────────────────────────

export interface AppSettings {
  businessName: string
  ownerName: string
  phone: string
  theme: 'light' | 'dark'
}

export const settingsStorage = {
  get(): AppSettings {
    if (typeof window === 'undefined') {
      return { businessName: 'Minha Confeitaria', ownerName: '', phone: '', theme: 'light' }
    }
    try {
      const raw = localStorage.getItem(KEYS.settings)
      return raw
        ? JSON.parse(raw)
        : { businessName: 'Minha Confeitaria', ownerName: '', phone: '', theme: 'light' }
    } catch {
      return { businessName: 'Minha Confeitaria', ownerName: '', phone: '', theme: 'light' }
    }
  },

  save(settings: AppSettings): void {
    if (typeof window === 'undefined') return
    localStorage.setItem(KEYS.settings, JSON.stringify(settings))
  },
}
