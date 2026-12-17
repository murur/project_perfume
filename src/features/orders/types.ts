export const orderStatuses = [
  'paid',
  'preparing',
  'shipped',
  'delivered',
  'cancelled',
] as const
export type OrderStatus = (typeof orderStatuses)[number]

export function isUuid(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)
  )
}

export type CheckoutQuoteLine = {
  productId: string
  quantity: number
  unitPriceKrw: number
}

export type ShippingDetails = {
  name: string
  phone: string
  address: string
}

export type OrderSummary = {
  id: string
  status: OrderStatus
  totalKrw: number
  createdAt: Date
}

export type OrderLine = {
  productId: string
  productName: string
  volumeMl: number
  unitPriceKrw: number
  quantity: number
}

export type OrderDetail = OrderSummary & {
  items: OrderLine[]
  shippingName: string | null
  shippingPhone: string | null
  shippingAddress: string | null
}
