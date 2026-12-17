import 'server-only'
import { requireAdmin } from '@/features/auth/session'
import type { OrderSummary } from '@/features/orders/types'
import { getSql } from '@/lib/db'

export const moderationPageSize = 30

export async function getModerationCategories() {
  await requireAdmin()
  return getSql()<{ slug: string; name: string }[]>`
    select slug, name from sillage.fragrance_families order by slug
  `
}

export async function getModerationReviews(page: number) {
  await requireAdmin()
  return getSql()<
    {
      id: string
      product: string
      rating: number
      body: string
      hidden: boolean
      username: string
    }[]
  >`
    select r.id, p.name as product, r.rating, r.body, r.hidden, u.username
    from sillage.reviews r
    join sillage.products p on p.id = r.product_id
    join sillage.users u on u.id = r.user_id
    order by r.created_at desc, r.id desc
    limit ${moderationPageSize + 1} offset ${(page - 1) * moderationPageSize}
  `
}

export async function getModerationMembers(q: string, page: number) {
  await requireAdmin()
  return getSql()<
    {
      id: string
      username: string
      email: string
      name: string
      role: string
      status: string
    }[]
  >`
    select id, username, email, name, role, status
    from sillage.users
    where status <> 'deleted' and (${q} = '' or strpos(lower(username || ' ' || email || ' ' || name), lower(${q})) > 0)
    order by created_at desc, id desc
    limit ${moderationPageSize + 1} offset ${(page - 1) * moderationPageSize}
  `
}

export async function getModerationMember(id: string, page: number) {
  await requireAdmin()
  const sql = getSql()
  const [member] = await sql<
    {
      id: string
      username: string
      name: string
      email: string
      phone: string | null
      address: string | null
      role: string
      status: string
      createdAt: Date
    }[]
  >`
    select id, username, name, email, phone, address, role, status, created_at as "createdAt"
    from sillage.users where id = ${id} and status <> 'deleted'
  `
  if (!member) return null
  const orders = await sql<OrderSummary[]>`
    select id, status, total_krw as "totalKrw", created_at as "createdAt"
    from sillage.orders where user_id = ${id}
    order by created_at desc, id desc
    limit ${moderationPageSize + 1} offset ${(page - 1) * moderationPageSize}
  `
  return { member, orders }
}

export function moderationPage(value: string | string[] | undefined) {
  return typeof value === 'string' && /^[1-9][0-9]{0,4}$/.test(value)
    ? Number(value)
    : 1
}
