// ─── INGREDIENTES ─────────────────────────────────────────────────────────────

export type IngredientUnit = 'g' | 'kg' | 'ml' | 'l' | 'un'

export interface Ingredient {
  id: string
  name: string
  unit: IngredientUnit
  pricePerUnit: number
  category: string
  isFavorite: boolean
}

// ─── PRODUTOS ─────────────────────────────────────────────────────────────────

export interface ProductIngredient {
  ingredientId: string
  ingredientName: string
  quantity: number
  unit: IngredientUnit
  unitCost: number
  totalCost: number
}

export interface Product {
  id: string
  name: string
  description?: string
  ingredients: ProductIngredient[]
  productionCost: number
  laborCost: number
  additionalCosts: number
  desiredMargin: number
  prepTimeMinutes: number
  yieldQuantity: number
  yieldUnit: string
  totalCost: number
  sellingPrice: number
  profit: number
  createdAt: string
}

// ─── PEDIDOS ──────────────────────────────────────────────────────────────────

export type OrderStatus =
  | 'pending'
  | 'in_progress'
  | 'ready'
  | 'delivered'
  | 'cancelled'

export interface OrderItem {
  id: string
  productId?: string
  productName: string
  quantity: number
  unitPrice: number
  totalPrice: number
  isFractional: boolean
  fractionDescription?: string
}

export interface Order {
  id: string
  orderNumber: number
  clientName: string
  clientPhone?: string
  items: OrderItem[]
  totalValue: number
  deliveryDate?: string
  status: OrderStatus
  notes?: string
  createdAt: string
}

// ─── FINANCEIRO ───────────────────────────────────────────────────────────────

export interface Sale {
  id: string
  orderId: string
  orderNumber: number
  clientName: string
  revenue: number
  cost: number
  profit: number
  margin: number
  saleDate: string
}

export interface FinancialSummary {
  totalRevenue: number
  totalCost: number
  totalProfit: number
  orderCount: number
  averageTicket: number
  averageMargin: number
}

export interface ChartDataPoint {
  date: string
  revenue: number
  profit: number
}

// ─── CONFIGURAÇÕES ────────────────────────────────────────────────────────────

export interface AppSettings {
  businessName: string
  ownerName: string
  phone: string
  theme: 'light' | 'dark'
}

// ─── CONSTANTES ───────────────────────────────────────────────────────────────

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pendente',
  in_progress: 'Em Produção',
  ready: 'Pronto',
  delivered: 'Entregue',
  cancelled: 'Cancelado',
}

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  pending: 'yellow',
  in_progress: 'blue',
  ready: 'green',
  delivered: 'gray',
  cancelled: 'red',
}

export const INGREDIENT_UNITS: { value: IngredientUnit; label: string }[] = [
  { value: 'g', label: 'Gramas (g)' },
  { value: 'kg', label: 'Quilogramas (kg)' },
  { value: 'ml', label: 'Mililitros (ml)' },
  { value: 'l', label: 'Litros (l)' },
  { value: 'un', label: 'Unidade (un)' },
]

export const INGREDIENT_CATEGORIES = [
  'Farináceos',
  'Açúcares',
  'Laticínios',
  'Ovos',
  'Chocolates',
  'Frutas',
  'Aromatizantes',
  'Fermentos',
  'Coberturas',
  'Embalagens',
  'Outros',
]
