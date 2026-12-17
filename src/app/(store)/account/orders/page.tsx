import Link from 'next/link'
import { requireUser } from '@/features/auth/session'
import {
  formatKrw,
  formatOrderDate,
  orderStatusLabels,
} from '@/features/orders/presentation'
import { listOwnedOrders } from '@/features/orders/queries'

export default async function OrdersPage() {
  const user = await requireUser('/account/orders')
  const orders = await listOwnedOrders(user.id)

  return (
    <section className="container py-12 md:py-20">
      <header className="mb-7">
        <p className="eyebrow">My Orders</p>
        <h1 className="page-title">주문 내역</h1>
      </header>
      {!orders.length ? (
        <div className="form-panel grid max-w-3xl justify-items-start gap-4">
          <p>아직 주문한 향수가 없습니다.</p>
          <Link className="button" href="/perfumes">
            향수 둘러보기
          </Link>
        </div>
      ) : (
        <ul
          className="form-panel max-w-3xl divide-y divide-[var(--line)]"
          aria-label="내 주문"
        >
          {orders.map((order) => (
            <li
              key={order.id}
              className="flex flex-wrap items-start justify-between gap-x-5 gap-y-2 py-4 first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
                <p className="text-sm text-[var(--muted)]">
                  <time dateTime={order.createdAt.toISOString()}>
                    {formatOrderDate(order.createdAt)}
                  </time>
                  <span> · {orderStatusLabels[order.status]}</span>
                </p>
                <Link
                  href={`/account/orders/${order.id}`}
                  className="mt-1 block break-all text-sm font-medium underline underline-offset-4"
                >
                  {order.id}
                </Link>
              </div>
              <p className="font-semibold tabular-nums">
                {formatKrw(order.totalKrw)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
