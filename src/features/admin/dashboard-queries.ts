import 'server-only'

import { requireAdmin } from '@/features/auth/session'
import type { OrderStatus } from '@/features/orders/types'
import { getSql } from '@/lib/db'

export type DashboardPeriod = 7 | 30

type Metrics = {
  members: number
  products: number
  todayOrders: number
  sales: number
}
type DailySales = { day: string; orders: number; revenue: number }
type CategorySales = { key: string; name: string; revenue: number }
type TopProduct = {
  id: string
  name: string
  quantity: number
  revenue: number
}
type CategoryStock = {
  key: string
  name: string
  soldOut: number
  low: number
  available: number
}
type RecentOrder = {
  id: string
  customer: string
  createdAt: Date
  total: number
  status: OrderStatus
}

export async function getDashboard(period: DashboardPeriod) {
  await requireAdmin()
  const sql = getSql()
  // 주문 집계는 서울 기준 자정부터 다음 자정까지로 나눕니다.
  const today = sql`(now() at time zone 'Asia/Seoul')::date`
  const firstDay = sql`(${today} - (${period}::int - 1))`
  const [metrics, daily, categories, topProducts, recent, stock] =
    await Promise.all([
      sql<Metrics[]>`
      select
        (select count(*) from sillage.users where status <> 'deleted')::float8 as members,
        (select count(*) from sillage.products where deleted_at is null)::float8 as products,
        count(*) filter (
          where created_at >= (${today}::timestamp at time zone 'Asia/Seoul')
          and created_at < ((${today} + 1)::timestamp at time zone 'Asia/Seoul')
        )::float8 as "todayOrders",
        coalesce(sum(total_krw) filter (where status <> 'cancelled'), 0)::float8 as sales
      from sillage.orders
    `,
      sql<DailySales[]>`
      select to_char(day, 'YYYY-MM-DD') as day,
        count(o.id)::float8 as orders,
        coalesce(sum(o.total_krw) filter (where o.status <> 'cancelled'), 0)::float8 as revenue
      from (
        select ${firstDay} + i as day
        from generate_series(0, ${period}::int - 1) i
      ) dates
      left join sillage.orders o
        on o.created_at >= (day::timestamp at time zone 'Asia/Seoul')
        and o.created_at < ((day + 1)::timestamp at time zone 'Asia/Seoul')
      group by day order by day
    `,
      sql<CategorySales[]>`
      select coalesce(i.family_slug, 'unknown') as key,
        coalesce(f.name, '향 계열 미기록') as name,
        sum(i.unit_price_krw::bigint * i.quantity)::float8 as revenue
      from sillage.order_items i
      join sillage.orders o on o.id = i.order_id
      left join sillage.fragrance_families f on f.slug = i.family_slug
      where o.status <> 'cancelled' and o.created_at >= (${firstDay}::timestamp at time zone 'Asia/Seoul')
        and o.created_at < ((${today} + 1)::timestamp at time zone 'Asia/Seoul')
      group by i.family_slug, f.name order by revenue desc, key
    `,
      sql<TopProduct[]>`
      select i.product_id as id, coalesce(p.name, min(i.product_name)) as name,
        sum(i.quantity)::float8 as quantity, sum(i.unit_price_krw::bigint * i.quantity)::float8 as revenue
      from sillage.order_items i
      join sillage.orders o on o.id = i.order_id
      left join sillage.products p on p.id = i.product_id
      where o.status <> 'cancelled' and o.created_at >= (${firstDay}::timestamp at time zone 'Asia/Seoul')
        and o.created_at < ((${today} + 1)::timestamp at time zone 'Asia/Seoul')
      group by i.product_id, p.name order by quantity desc, revenue desc, id limit 5
    `,
      sql<RecentOrder[]>`
      select o.id, u.name as customer, o.created_at as "createdAt", o.total_krw as total, o.status
      from sillage.orders o join sillage.users u on u.id = o.user_id
      order by o.created_at desc, o.id desc limit 5
    `,
      sql<CategoryStock[]>`
      select f.slug as key, f.name,
        (count(*) filter (where p.stock = 0))::int as "soldOut",
        (count(*) filter (where p.stock between 1 and 3))::int as low,
        (count(*) filter (where p.stock > 3))::int as available
      from sillage.products p
      join sillage.fragrance_families f on p.family_slug = f.slug
      where p.is_active and p.deleted_at is null
      group by f.slug, f.name order by "soldOut" desc, low desc, f.slug
    `,
    ])
  return { metrics: metrics[0], daily, categories, topProducts, recent, stock }
}
