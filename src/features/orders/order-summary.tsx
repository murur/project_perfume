import { formatKrw, formatOrderDate, orderStatusLabels } from './presentation'
import type { OrderDetail } from './types'

export function OrderSummary({ order }: { order: OrderDetail }) {
  return (
    <section className="form-panel grid gap-6" aria-label="주문 정보">
      <dl className="grid gap-x-6 gap-y-3 text-sm [&_dt]:text-[var(--muted)] sm:grid-cols-2">
        <div>
          <dt className="font-medium">주문 번호</dt>
          <dd className="break-all">{order.id}</dd>
        </div>
        <div>
          <dt className="font-medium">주문 상태</dt>
          <dd>{orderStatusLabels[order.status]}</dd>
        </div>
        <div>
          <dt className="font-medium">주문 일시</dt>
          <dd>
            <time dateTime={order.createdAt.toISOString()}>
              {formatOrderDate(order.createdAt)}
            </time>
          </dd>
        </div>
      </dl>
      <ul className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
        {order.items.map((item) => (
          <li
            key={item.productId}
            className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 py-3"
          >
            <div>
              <p className="font-medium">{item.productName}</p>
              <p className="text-sm text-[var(--muted)]">
                {item.volumeMl} ml · {formatKrw(item.unitPriceKrw)} ×{' '}
                {item.quantity}개
              </p>
            </div>
            <p className="font-medium tabular-nums">
              {formatKrw(item.unitPriceKrw * item.quantity)}
            </p>
          </li>
        ))}
      </ul>
      {order.shippingName && order.shippingPhone && order.shippingAddress && (
        <dl className="grid gap-3 text-sm sm:grid-cols-2 [&_dt]:font-medium [&_dt]:text-[var(--muted)]">
          <div>
            <dt>받는 분</dt>
            <dd className="wrap-anywhere">{order.shippingName}</dd>
          </div>
          <div>
            <dt>연락처</dt>
            <dd className="wrap-anywhere">{order.shippingPhone}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt>배송 주소</dt>
            <dd className="wrap-anywhere">{order.shippingAddress}</dd>
          </div>
        </dl>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] bg-[var(--panel)] p-3">
        <p>결제 금액</p>
        <p className="text-lg font-semibold tabular-nums">
          {formatKrw(order.totalKrw)}
        </p>
      </div>
    </section>
  )
}
