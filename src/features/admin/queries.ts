import 'server-only'

import { requireAdmin } from '@/features/auth/session'
import { getSql } from '@/lib/db'
import type { OrderStatus } from '@/features/orders/types'
import { moderationPageSize } from './moderation-queries'

export type AdminProduct = {
  id: string
  slug: string
  family_slug: string
  brand: string
  name: string
  description: string
  volume_ml: number
  price_krw: number
  stock: number
  top_notes: string[]
  middle_notes: string[]
  base_notes: string[]
  seasons: string[]
  longevity: string | null
  image_url: string | null
  source_url: string | null
  is_active: boolean
}

export type Family = { slug: string; name: string }

type OrderLine = {
  id: string
  name: string
  volume: number
  price: number
  quantity: number
}

type AdminOrder = {
  id: string
  status: OrderStatus
  total_krw: number
  created_at: Date
  customer: string
  customer_id: string
  customer_status: string
  shipping_name: string | null
  shipping_phone: string | null
  shipping_address: string | null
  items: OrderLine[]
}

export async function listAdminProducts(q: string, page: number) {
  await requireAdmin()
  const sql = getSql()
  return sql<
    (Pick<
      AdminProduct,
      'id' | 'brand' | 'name' | 'stock' | 'price_krw' | 'is_active'
    > & {
      family_name: string
    })[]
  >`
    select p.id, p.brand, p.name, p.price_krw, p.stock, p.is_active, f.name as family_name
    from sillage.products p
    join sillage.fragrance_families f on f.slug = p.family_slug
    where p.deleted_at is null
      and (${q} = '' or strpos(lower(p.name || ' ' || p.brand || ' ' || f.name), lower(${q})) > 0)
    order by p.created_at desc, p.slug
    limit ${moderationPageSize + 1} offset ${(page - 1) * moderationPageSize}
  `
}

export async function getAdminProduct(id: string) {
  await requireAdmin()
  const sql = getSql()
  const [product] = await sql<AdminProduct[]>`
    select id, slug, family_slug, brand, name, description, volume_ml, price_krw,
      stock, top_notes, middle_notes, base_notes, seasons, longevity,
      image_url, source_url, is_active
    from sillage.products
    where id = ${id} and deleted_at is null
  `
  return product
}

export async function listAdminFamilies() {
  await requireAdmin()
  const sql = getSql()
  return sql<Family[]>`
    select slug, name from sillage.fragrance_families order by name
  `
}

export async function listAdminOrders(status: OrderStatus | '', page: number) {
  await requireAdmin()
  const sql = getSql()
  return sql<
    Omit<
      AdminOrder,
      'items' | 'shipping_name' | 'shipping_phone' | 'shipping_address'
    >[]
  >`
    select o.id, o.status, o.total_krw, o.created_at, u.id as customer_id, u.status as customer_status, u.name as customer
    from sillage.orders o join sillage.users u on u.id = o.user_id
    where (${status} = '' or o.status = ${status})
    order by o.created_at desc, o.id desc
    limit ${moderationPageSize + 1} offset ${(page - 1) * moderationPageSize}
  `
}

export async function getAdminOrder(id: string) {
  await requireAdmin()
  const sql = getSql()
  const [order] = await sql<AdminOrder[]>`
    select o.id, o.status, o.total_krw, o.created_at, u.id as customer_id, u.status as customer_status, u.name as customer,
      o.shipping_name, o.shipping_phone, o.shipping_address,
      coalesce(
        jsonb_agg(
          jsonb_build_object('id', i.product_id, 'name', i.product_name, 'volume', i.volume_ml,
            'price', i.unit_price_krw, 'quantity', i.quantity)
          order by i.product_name, i.product_id
        ) filter (where i.product_id is not null), '[]'::jsonb
      ) as items
    from sillage.orders o
    join sillage.users u on u.id = o.user_id
    left join sillage.order_items i on i.order_id = o.id
    where o.id = ${id}
    group by o.id, u.id
  `
  return order
}
