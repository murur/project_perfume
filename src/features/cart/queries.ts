import 'server-only'
import { getSql } from '@/lib/db'
import type { CartLine } from './types'

export function listCartLines(userId: string) {
  return getSql()<CartLine[]>`
    select p.id as "productId", p.slug, p.name, p.brand,
      p.volume_ml as "volumeMl", p.price_krw as "unitPriceKrw",
      p.stock, (p.is_active and p.deleted_at is null) as "isActive", cart.quantity
    from sillage.cart_items cart
    join sillage.products p on p.id = cart.product_id
    where cart.user_id = ${userId}
    order by p.brand, p.name, p.id
  `
}

export async function countCartItems(userId: string) {
  const [row] = await getSql()<{ count: number }[]>`
    select coalesce(sum(quantity), 0)::int as count
    from sillage.cart_items where user_id = ${userId}
  `
  return row.count
}
