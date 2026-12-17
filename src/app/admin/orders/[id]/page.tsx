import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { adminCancelOrder, advanceOrder } from '@/features/admin/actions'
import { ModerationForm } from '@/features/admin/moderation-form'
import { getAdminOrder } from '@/features/admin/queries'
import { nextOrderStatus } from '@/features/admin/status'
import {
  formatKrw,
  formatOrderDate,
  orderStatusLabels,
} from '@/features/orders/presentation'
import { isUuid } from '@/features/orders/types'
import styles from '@/features/admin/admin.module.css'

export const metadata: Metadata = { title: '관리자 주문 상세' }

const notices: Record<string, string> = {
  'order-saved': '주문 상태를 변경했습니다.',
  'order-changed': '주문 상태가 바뀌었습니다. 새 상태를 확인해 주세요.',
  cancelled: '주문을 취소하고 해당 상품의 재고를 복구했습니다.',
}

export default async function AdminOrderDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ notice?: string | string[] }>
}) {
  const [{ id }, { notice }] = await Promise.all([params, searchParams])
  if (!isUuid(id)) notFound()
  const order = await getAdminOrder(id)
  if (!order) notFound()
  const next = nextOrderStatus(order.status)
  const canCancel = order.status === 'paid' || order.status === 'preparing'
  const message =
    typeof notice === 'string' && Object.hasOwn(notices, notice)
      ? notices[notice]
      : null

  return (
    <>
      <div className={styles.header}>
        <div>
          <h1 className="page-title">주문 상세</h1>
          <p className={`wrap-anywhere ${styles.meta}`}>{order.id}</p>
        </div>
        <Link className="button-outline" href="/admin/orders">
          주문 목록
        </Link>
      </div>
      {message && (
        <p className={`notice ${styles.notice}`} role="status">
          {message}
        </p>
      )}
      <div className={styles.edit}>
        <section className={styles.panel} aria-labelledby="items">
          <h2 className={styles.sectionTitle} id="items">
            주문 상품
          </h2>
          {order.items.length === 0 ? (
            <p className={styles.meta}>주문 상품 정보가 없습니다.</p>
          ) : (
            <ul className={styles.orderLines}>
              {order.items.map((item) => (
                <li key={item.id}>
                  <span>
                    {item.name} · {item.volume} ml · {item.quantity}개
                  </span>
                  <span>
                    {formatKrw(item.price)} × {item.quantity}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p>
            <strong>합계 {formatKrw(order.total_krw)}</strong>
          </p>
        </section>
        <section className={styles.panel} aria-labelledby="shipping">
          <h2 className={styles.sectionTitle} id="shipping">
            배송 및 상태
          </h2>
          <dl className={styles.details}>
            <div>
              <dt>주문자</dt>
              <dd>
                {order.customer_status === 'deleted' ? (
                  order.customer
                ) : (
                  <Link
                    className="text-link"
                    href={`/admin/members/${order.customer_id}`}
                  >
                    {order.customer}
                  </Link>
                )}
              </dd>
            </div>
            <div>
              <dt>주문 시각</dt>
              <dd>
                <time dateTime={order.created_at.toISOString()}>
                  {formatOrderDate(order.created_at)}
                </time>
              </dd>
            </div>
            <div>
              <dt>받는 사람</dt>
              <dd>{order.shipping_name || '기록 없음'}</dd>
            </div>
            <div>
              <dt>연락처</dt>
              <dd>{order.shipping_phone || '기록 없음'}</dd>
            </div>
            <div>
              <dt>배송지</dt>
              <dd>{order.shipping_address || '기록 없음'}</dd>
            </div>
            <div>
              <dt>상태</dt>
              <dd>
                <span className={styles.pill}>
                  {orderStatusLabels[order.status]}
                </span>
              </dd>
            </div>
          </dl>
          {(next || canCancel) && (
            <div className={styles.actions}>
              {next && (
                <form action={advanceOrder.bind(null, id)}>
                  <input type="hidden" name="status" value={order.status} />
                  <button className="button-outline" type="submit">
                    {orderStatusLabels[next]} 처리
                  </button>
                </form>
              )}
              {canCancel && (
                <ModerationForm
                  action={adminCancelOrder.bind(null, id)}
                  label="주문 취소"
                  confirmText="이 모의 주문을 취소할까요? 상품 재고가 복구됩니다."
                />
              )}
            </div>
          )}
        </section>
      </div>
    </>
  )
}
