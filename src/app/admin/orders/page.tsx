import type { Metadata } from 'next'
import Link from 'next/link'
import { listAdminOrders } from '@/features/admin/queries'
import {
  moderationPage,
  moderationPageSize,
} from '@/features/admin/moderation-queries'
import {
  formatKrw,
  formatOrderDate,
  orderStatusLabels,
} from '@/features/orders/presentation'
import { orderStatuses } from '@/features/orders/types'
import styles from '@/features/admin/admin.module.css'

export const metadata: Metadata = { title: '관리자 주문 관리' }

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{
    status?: string | string[]
    page?: string | string[]
  }>
}) {
  const { status: raw, page: rawPage } = await searchParams
  const status = orderStatuses.find((value) => value === raw) ?? ''
  const page = moderationPage(rawPage)
  const rows = await listAdminOrders(status, page)
  const href = (target: number) =>
    `?${new URLSearchParams({ status, page: String(target) })}`

  return (
    <>
      <div className={styles.header}>
        <h1 className="page-title">주문 관리</h1>
      </div>
      <form
        action="/admin/orders"
        className={`${styles.filters} ${styles.actions}`}
      >
        <label className={styles.label}>
          주문 상태
          <select name="status" defaultValue={status}>
            <option value="">모든 상태</option>
            {orderStatuses.map((value) => (
              <option key={value} value={value}>
                {orderStatusLabels[value]}
              </option>
            ))}
          </select>
        </label>
        <button className="button-outline" type="submit">
          조회
        </button>
      </form>
      {rows.length === 0 ? (
        <p className="notice">표시할 주문이 없습니다.</p>
      ) : (
        <ul className={styles.list}>
          {rows.slice(0, moderationPageSize).map((order) => (
            <li className={styles.product} key={order.id}>
              <div>
                <h2 className={styles.sectionTitle}>{order.customer}</h2>
                <p className={styles.meta}>주문 {order.id}</p>
                <p className={styles.productMeta}>
                  <time dateTime={order.created_at.toISOString()}>
                    {formatOrderDate(order.created_at)}
                  </time>
                  <span className={styles.pill}>
                    {orderStatusLabels[order.status]}
                  </span>
                  <strong>{formatKrw(order.total_krw)}</strong>
                </p>
              </div>
              <Link
                className="button-outline"
                href={`/admin/orders/${order.id}`}
                aria-label={`${order.customer} 주문 ${order.id} 상세 보기`}
              >
                주문 상세
              </Link>
            </li>
          ))}
        </ul>
      )}
      <nav className={styles.pagination} aria-label="주문 페이지">
        {page > 1 && (
          <Link href={href(page - 1)} className="text-link">
            이전
          </Link>
        )}
        {rows.length > moderationPageSize && (
          <Link href={href(page + 1)} className="text-link">
            다음
          </Link>
        )}
      </nav>
    </>
  )
}
