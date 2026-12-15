import 'server-only'

import { getSql, hasDatabase } from '@/lib/db'
import { families, sortOptions, type Product } from './types'

type CatalogOptions = {
  q?: string
  family?: string
  sort?: string
  limit?: number
  inStock?: boolean
}

export async function listProducts(options: CatalogOptions = {}) {
  if (!hasDatabase()) return []
  const q = (options.q ?? '').trim().slice(0, 100)
  const family = families.some((item) => item.slug === options.family)
    ? (options.family ?? '')
    : ''
  const sort = sortOptions.some((item) => item.value === options.sort)
    ? (options.sort ?? 'latest')
    : 'latest'
  const limit = options.limit ?? null
  const sql = getSql()

  return sql<Product[]>`
    select p.*, f.name as family_name
    from sillage.products p
    join sillage.fragrance_families f on f.slug = p.family_slug
    where p.is_active
      and (not ${options.inStock ?? false} or p.stock > 0)
      and (${q} = '' or strpos(lower(p.name || ' ' || p.brand), lower(${q})) > 0)
      and (${family} = '' or p.family_slug = ${family})
    order by
      case when ${sort} = 'price_asc' then p.price_krw end asc,
      case when ${sort} = 'price_desc' then p.price_krw end desc,
      p.created_at desc, p.slug asc
    limit ${limit}::integer
  `
}

export async function getProduct(slug: string) {
  if (!hasDatabase() || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null
  const [product] = await getSql()<Product[]>`
    select p.*, f.name as family_name
    from sillage.products p
    join sillage.fragrance_families f on f.slug = p.family_slug
    where p.slug = ${slug} and p.is_active
  `
  return product ?? null
}
