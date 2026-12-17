import 'server-only'
import { getSql } from '@/lib/db'
import {
  isUuid,
  type OrderDetail,
  type OrderLine,
  type OrderSummary,
} from './types'

export function listOwnedOrders(userId: string) {
  return getSql()<OrderSummary[]>`
    select id, status, total_krw as "totalKrw", created_at as "createdAt"
    from sillage.orders where user_id = ${userId}
    order by created_at desc, id desc
  `
}

export async function getOwnedOrder(
  userId: string,
  orderId: string,
): Promise<OrderDetail | null> {
  if (!isUuid(orderId)) return null

  const sql = getSql()
  const [order] = await sql<Omit<OrderDetail, 'items'>[]>`
    select id, status, total_krw as "totalKrw", created_at as "createdAt",
      shipping_name as "shippingName", shipping_phone as "shippingPhone", shipping_address as "shippingAddress"
    from sillage.orders where id = ${orderId} and user_id = ${userId}
  `
  if (!order) return null

  const items = await sql<OrderLine[]>`
    select item.product_id as "productId", item.product_name as "productName",
      item.volume_ml as "volumeMl", item.unit_price_krw as "unitPriceKrw", item.quantity
    from sillage.order_items item
    join sillage.orders customer_order on customer_order.id = item.order_id
    where customer_order.id = ${orderId} and customer_order.user_id = ${userId}
    order by item.product_name, item.product_id
  `
  return { ...order, items }
}
