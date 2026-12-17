import 'server-only'
import { getSql } from '@/lib/db'
import { isUuid } from './types'

export async function cancelOrder(
  orderId: string,
  { memberId }: { memberId?: string },
): Promise<'cancelled' | 'unchanged'> {
  if (!isUuid(orderId) || (memberId !== undefined && !isUuid(memberId)))
    return 'unchanged'

  return getSql().begin(async (tx) => {
    if (memberId) {
      const [active] = await tx`
        select id from sillage.users where id = ${memberId} and status = 'active' for update
      `
      if (!active) return 'unchanged'
    }

    // 상태를 바꾸는 SQL이 해당 주문을 잠급니다. 이미 취소했거나 배송을 시작한 주문은 돌려놓지 않습니다.
    const [order] = await tx`
      update sillage.orders set status = 'cancelled'
      where id = ${orderId}
        and (
          (${memberId ?? null}::uuid is null and status in ('paid', 'preparing'))
          or (user_id = ${memberId ?? null}::uuid and status = 'paid')
        )
      returning id
    `
    if (!order) return 'unchanged'

    // 결제와 같은 상품 ID 순서로 잠근 뒤 재고를 복원합니다.
    const lines = await tx<{ productId: string; quantity: number }[]>`
      select p.id as "productId", item.quantity
      from sillage.order_items item
      join sillage.products p on p.id = item.product_id
      where item.order_id = ${orderId}
      order by p.id for update of p
    `
    for (const line of lines) {
      await tx`
        update sillage.products set stock = stock + ${line.quantity} where id = ${line.productId}
      `
    }

    return 'cancelled'
  })
}
