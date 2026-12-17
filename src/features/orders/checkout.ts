import 'server-only'
import { getSql } from '@/lib/db'
import type { CheckoutQuoteLine, OrderLine, ShippingDetails } from './types'

type CheckoutLine = CheckoutQuoteLine &
  OrderLine & { stock: number; isActive: boolean; familySlug: string }
type CheckoutError =
  'empty' | 'stock' | 'changed' | 'declined' | 'total' | 'inactive'
type CheckoutResult = { orderId: string } | { error: CheckoutError }

export async function placeOrder(
  userId: string,
  key: string,
  quote: CheckoutQuoteLine[],
  scenario: 'success' | 'failure',
  shipping: ShippingDetails,
): Promise<CheckoutResult> {
  return getSql().begin(async (tx): Promise<CheckoutResult> => {
    const [active] = await tx`
      select id from sillage.users where id = ${userId} and status = 'active' for update
    `
    if (!active) return { error: 'inactive' }
    const [previous] = await tx<{ id: string }[]>`
      select id from sillage.orders where user_id = ${userId} and checkout_key = ${key}
    `
    if (previous) return { orderId: previous.id }
    if (!quote.length) return { error: 'empty' }

    const chosenProducts = quote.map((item) => item.productId)

    // 주문이 겹쳐도 항상 같은 상품 순서로 재고 행을 잠급니다.
    const lines = await tx<CheckoutLine[]>`
      select p.id as "productId", p.name as "productName", p.volume_ml as "volumeMl",
        p.price_krw as "unitPriceKrw", p.stock, p.family_slug as "familySlug",
        (p.is_active and p.deleted_at is null) as "isActive", cart.quantity
      from sillage.cart_items cart
      join sillage.products p on p.id = cart.product_id
      where cart.user_id = ${userId} and p.id = any(${chosenProducts}::uuid[])
      order by p.id for update of p
    `
    if (quote.length !== lines.length) return { error: 'changed' }
    if (lines.some((line) => !line.isActive || line.quantity > line.stock))
      return { error: 'stock' }

    const shown = new Map(quote.map((line) => [line.productId, line]))
    const quoteChanged = lines.some(({ productId, quantity, unitPriceKrw }) => {
      const item = shown.get(productId)
      return item?.quantity !== quantity || item?.unitPriceKrw !== unitPriceKrw
    })
    if (quoteChanged) return { error: 'changed' }
    if (scenario === 'failure') return { error: 'declined' }

    // 화면이 보낸 금액과 관계없이 잠긴 DB 행의 가격으로 계산합니다.
    const total = lines.reduce(
      (amount, line) => amount + line.quantity * line.unitPriceKrw,
      0,
    )
    if (total > 2_147_483_647) return { error: 'total' }

    const [order] = await tx<{ id: string }[]>`
      insert into sillage.orders
        (user_id, checkout_key, total_krw, shipping_name, shipping_phone, shipping_address)
      values (${userId}, ${key}, ${total}, ${shipping.name}, ${shipping.phone}, ${shipping.address})
      returning id
    `
    for (const line of lines) {
      await tx`
        insert into sillage.order_items
          (order_id, product_id, product_name, volume_ml, unit_price_krw, quantity, family_slug)
        values (${order.id}, ${line.productId}, ${line.productName}, ${line.volumeMl},
          ${line.unitPriceKrw}, ${line.quantity}, ${line.familySlug})
      `
      await tx`
        update sillage.products set stock = stock - ${line.quantity} where id = ${line.productId}
      `
    }

    await tx`
      delete from sillage.cart_items where user_id = ${userId}
        and product_id = any(${chosenProducts}::uuid[])
    `
    return { orderId: order.id }
  })
}
