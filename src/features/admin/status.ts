import type { OrderStatus } from '@/features/orders/types'

export function nextOrderStatus(status: string): OrderStatus | undefined {
  if (status === 'paid' || status === 'preparing') return 'shipped'
  if (status === 'shipped') return 'delivered'
}
