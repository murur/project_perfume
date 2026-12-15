import 'server-only'
import { getSql } from '@/lib/db'
import type { CheckoutQuoteLine, OrderLine } from './types'

type CheckoutLine = CheckoutQuoteLine &
  OrderLine & { stock: number; isActive: boolean }
type CheckoutError = 'empty' | 'stock' | 'changed' | 'declined' | 'total'
type CheckoutResult = { orderId: string } | { error: CheckoutError }

export async function placeOrder(
  userId: string,
  key: string,
  quote: CheckoutQuoteLine[],
  scenario: 'success' | 'failure',
): Promise<CheckoutResult> {
  return getSql().begin(async (tx): Promise<CheckoutResult> => {
    await tx`select id from sillage.users where id = ${userId} for update`
    const [previous] = await tx<{ id: string }[]>`
      select id from sillage.orders where user_id = ${userId} and checkout_key = ${key}
    `
    if (previous) return { orderId: previous.id }

    // 주문이 겹쳐도 항상 같은 상품 순서로 재고 행을 잠급니다.
    const lines = await tx<CheckoutLine[]>`
      select p.id as "productId", p.name as "productName", p.volume_ml as "volumeMl",
        p.price_krw as "unitPriceKrw", p.stock, p.is_active as "isActive", cart.quantity
      from sillage.cart_items cart
      join sillage.products p on p.id = cart.product_id
      where cart.user_id = ${userId}
      order by p.id for update of p
    `
    if (!lines.length) return { error: 'empty' }
    if (lines.some((line) => !line.isActive || line.quantity > line.stock))
      return { error: 'stock' }

    const shown = new Map(quote.map((line) => [line.productId, line]))
    const quoteChanged = lines.some(({ productId, quantity, unitPriceKrw }) => {
      const item = shown.get(productId)
      return item?.quantity !== quantity || item?.unitPriceKrw !== unitPriceKrw
    })
    if (quote.length !== lines.length || quoteChanged)
      return { error: 'changed' }
    if (scenario === 'failure') return { error: 'declined' }

    // 화면이 보낸 금액과 관계없이 잠긴 DB 행의 가격으로 계산합니다.
    const total = lines.reduce(
      (amount, line) => amount + line.quantity * line.unitPriceKrw,
      0,
    )
    if (total > 2_147_483_647) return { error: 'total' }

    const [order] = await tx<{ id: string }[]>`
      insert into sillage.orders (user_id, checkout_key, total_krw)
      values (${userId}, ${key}, ${total}) returning id
    `
    for (const line of lines) {
      await tx`
        insert into sillage.order_items
          (order_id, product_id, product_name, volume_ml, unit_price_krw, quantity)
        values (${order.id}, ${line.productId}, ${line.productName}, ${line.volumeMl},
          ${line.unitPriceKrw}, ${line.quantity})
      `
      await tx`
        update sillage.products set stock = stock - ${line.quantity} where id = ${line.productId}
      `
    }

    await tx`delete from sillage.cart_items where user_id = ${userId}`
    return { orderId: order.id }
  })
}
