import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDistanceToNow, isToday, isTomorrow, isPast } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Order } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

export function formatDate(date: string | Date, pattern = 'dd/MM/yyyy'): string {
  return format(new Date(date), pattern, { locale: ptBR })
}

export function formatDateTime(date: string | Date): string {
  return format(new Date(date), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })
}

export function formatRelativeTime(date: string | Date): string {
  return formatDistanceToNow(new Date(date), { locale: ptBR, addSuffix: true })
}

export function isDeliveryToday(date?: string): boolean {
  if (!date) return false
  return isToday(new Date(date))
}

export function isDeliveryTomorrow(date?: string): boolean {
  if (!date) return false
  return isTomorrow(new Date(date))
}

export function isDeliveryOverdue(date?: string): boolean {
  if (!date) return false
  return isPast(new Date(date)) && !isToday(new Date(date))
}

export function formatPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.length === 11) {
    return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`
  }
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 6)}-${cleaned.slice(6)}`
  }
  return phone
}

export function generateWhatsAppLink(phone: string, message: string): string {
  const cleaned = phone.replace(/\D/g, '')
  const phoneWithCountry = cleaned.startsWith('55') ? cleaned : `55${cleaned}`
  return `https://wa.me/${phoneWithCountry}?text=${encodeURIComponent(message)}`
}

export function generateOrderWhatsAppMessage(order: Order): string {
  const itemsList = order.items
    .map((item) => {
      const qty = item.fractionDescription || `${item.quantity}x`
      return `• ${qty} ${item.productName} - ${formatCurrency(item.totalPrice)}`
    })
    .join('\n')

  const deliveryInfo = order.deliveryDate
    ? `\n📅 Entrega: ${formatDate(order.deliveryDate)}`
    : ''

  const notesInfo = order.notes ? `\n📝 Obs: ${order.notes}` : ''

  return `🎂 *Conflix - Confirmação de Pedido*

Olá, ${order.clientName}!

Seu pedido *#${order.orderNumber}* foi registrado:

${itemsList}

💰 *Total: ${formatCurrency(order.totalValue)}*${deliveryInfo}${notesInfo}

Obrigado pela preferência! 🍰`
}

export function calculatePricing(
  ingredientCost: number,
  productionCost: number,
  laborCost: number,
  additionalCosts: number,
  desiredMargin: number
): {
  totalCost: number
  sellingPrice: number
  profit: number
  margin: number
} {
  const totalCost = ingredientCost + productionCost + laborCost + additionalCosts
  const sellingPrice =
    desiredMargin >= 100 ? totalCost * 2 : totalCost / (1 - desiredMargin / 100)
  const profit = sellingPrice - totalCost
  const margin = sellingPrice > 0 ? (profit / sellingPrice) * 100 : 0

  return { totalCost, sellingPrice, profit, margin }
}

export function formatPercentage(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return `${text.slice(0, maxLength)}...`
}
