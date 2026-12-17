import 'server-only'

import { getSql, hasDatabase } from '@/lib/db'
import { families, sortOptions, type Product } from './types'

// Slug와 추천 점수 규칙은 유지하고, 손님에게 보이는 계열 이름만 DB에서 읽습니다.
export async function listCatalogFamilies() {
  if (!hasDatabase()) return families.map((family) => ({ ...family }))
  const names = await getSql()<{ slug: string; name: string }[]>`
    select slug, name from sillage.fragrance_families
  `
  return families.map((family) => ({
    ...family,
    name: names.find((row) => row.slug === family.slug)?.name ?? family.name,
  }))
}

type CatalogOptions = {
  q?: string
  family?: string
  sort?: string
  limit?: number
  page?: number
  inStock?: boolean
}

type ProductRow = Product & { total: number }
export const catalogPageSize = 12

async function queryProducts(options: CatalogOptions) {
  if (!hasDatabase()) return []
  const q = (options.q ?? '').trim().slice(0, 100)
  const family = families.some((item) => item.slug === options.family)
    ? (options.family ?? '')
    : ''
  const sort = sortOptions.some((item) => item.value === options.sort)
    ? (options.sort ?? 'latest')
    : 'latest'
  const limit = options.limit ?? null
  const offset = limit ? ((options.page ?? 1) - 1) * limit : 0
  const sql = getSql()

  return sql<ProductRow[]>`
    select p.*, f.name as family_name, (count(*) over ())::int as total
    from sillage.products p
    join sillage.fragrance_families f on f.slug = p.family_slug
    where p.is_active and p.deleted_at is null
      and (not ${options.inStock ?? false} or p.stock > 0)
      and (${q} = '' or strpos(
        lower(concat_ws(' ', p.name, p.brand, p.description,
          array_to_string(p.top_notes || p.middle_notes || p.base_notes, ' '))),
        lower(${q})
      ) > 0)
      and (${family} = '' or p.family_slug = ${family})
    order by
      case when ${sort} = 'popular' then (
        select coalesce(sum(i.quantity), 0)
        from sillage.order_items i
        join sillage.orders o on o.id = i.order_id
        where i.product_id = p.id and o.status <> 'cancelled'
      ) end desc,
      case when ${sort} = 'price_asc' then p.price_krw end asc,
      case when ${sort} = 'price_desc' then p.price_krw end desc,
      p.created_at desc, p.slug asc
    limit ${limit}::integer offset ${offset}::integer
  `
}

export function listProducts(options: CatalogOptions = {}): Promise<Product[]> {
  return queryProducts(options)
}

export async function getCatalogPage(options: CatalogOptions) {
  const page = options.page ?? 1
  const rows = await queryProducts({ ...options, page, limit: catalogPageSize })
  if (!rows.length && page > 1) {
    const firstPage = await queryProducts({
      ...options,
      page: 1,
      limit: catalogPageSize,
    })
    return { products: firstPage, total: firstPage[0]?.total ?? 0, page: 1 }
  }
  return { products: rows, total: rows[0]?.total ?? 0, page }
}

export async function getProduct(slug: string) {
  if (!hasDatabase() || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null
  const [product] = await getSql()<Product[]>`
    select p.*, f.name as family_name
    from sillage.products p
    join sillage.fragrance_families f on f.slug = p.family_slug
    where p.slug = ${slug} and p.is_active and p.deleted_at is null
  `
  return product ?? null
}
