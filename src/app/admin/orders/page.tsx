import { advanceOrder } from '@/features/admin/actions'
import { listAdminOrders } from '@/features/admin/queries'
import { nextOrderStatus } from '@/features/admin/status'
import {
  formatKrw,
  formatOrderDate,
  orderStatusLabels,
} from '@/features/orders/presentation'
import styles from '@/features/admin/admin.module.css'

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string | string[] }>
}) {
  const [orders, { notice }] = await Promise.all([
    listAdminOrders(),
    searchParams,
  ])
  const message =
    notice === 'order-saved'
      ? '주문 상태를 변경했습니다.'
      : notice === 'order-changed'
        ? '주문 상태가 바뀌었습니다. 새 상태를 확인해 주세요.'
        : null

  return (
    <>
      <div className={styles.header}>
        <h1 className="page-title">주문 관리</h1>
      </div>
      {message && (
        <p className={`notice ${styles.notice}`} role="status">
          {message}
        </p>
      )}
      {orders.length === 0 ? (
        <p className="notice">접수된 주문이 없습니다.</p>
      ) : (
        <ul className={styles.list}>
          {orders.map((order) => {
            const next = nextOrderStatus(order.status)
            return (
              <li
                className={styles.order}
                key={order.id}
                id={`order-${order.id}`}
              >
                <div className={styles.orderHeader}>
                  <div>
                    <h2 className={styles.sectionTitle}>{order.customer}</h2>
                    <p className={styles.meta}>
                      주문 {order.id} ·{' '}
                      <time dateTime={order.created_at.toISOString()}>
                        {formatOrderDate(order.created_at)}
                      </time>
                    </p>
                  </div>
                  <span className={styles.pill}>
                    {orderStatusLabels[order.status]}
                  </span>
                </div>
                <ul className={styles.orderLines} aria-label="주문 상품">
                  {order.items.map((item) => (
                    <li key={item.id}>
                      <span>
                        {item.name} {item.volume} ml · {item.quantity}개
                      </span>
                      <span>{formatKrw(item.price * item.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <div className={styles.product}>
                  <p>
                    <strong>합계 {formatKrw(order.total_krw)}</strong>
                  </p>
                  {next && (
                    <form action={advanceOrder.bind(null, order.id)}>
                      <input type="hidden" name="status" value={order.status} />
                      <button className="button-outline" type="submit">
                        {orderStatusLabels[next]} 처리
                      </button>
                    </form>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
