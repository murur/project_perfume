import 'server-only'

import type { Product } from '@/features/catalog/types'
import { getSql } from '@/lib/db'

export async function listWishlist(userId: string) {
  return getSql()<Product[]>`
    select p.*, f.name as family_name
    from sillage.wishlist w
    join sillage.products p on p.id = w.product_id
    join sillage.fragrance_families f on f.slug = p.family_slug
    where w.user_id = ${userId} and p.is_active and p.deleted_at is null
    order by w.created_at desc, p.slug
  `
}

export async function isWishlisted(userId: string, productId: string) {
  const [item] = await getSql()`
    select 1 from sillage.wishlist where user_id = ${userId} and product_id = ${productId}
  `
  return Boolean(item)
}
