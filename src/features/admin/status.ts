import { orderStatuses, type OrderStatus } from '@/features/orders/types'

export function nextOrderStatus(status: string): OrderStatus | undefined {
  const index = orderStatuses.findIndex((item) => status === item)
  return index < 0 ? undefined : orderStatuses[index + 1]
}
