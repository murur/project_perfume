import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireUser } from '@/features/auth/session'
import { cancelOwnOrder } from '@/features/orders/actions'
import { OrderSummary } from '@/features/orders/order-summary'
import { PendingButton } from '@/features/orders/pending-button'
import { getOwnedOrder } from '@/features/orders/queries'
import { isUuid } from '@/features/orders/types'

const messages = {
  cancelled: '주문을 취소했습니다.',
  unchanged: '이 주문은 현재 상태에서 취소할 수 없습니다.',
  failed: '주문을 취소하지 못했습니다. 잠시 후 다시 시도해 주세요.',
} as const

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ status?: string | string[] }>
}) {
  const { id } = await params
  if (!isUuid(id)) notFound()
  const user = await requireUser(`/account/orders/${id}`)
  const order = await getOwnedOrder(user.id, id)
  if (!order) notFound()
  const { status } = await searchParams
  const message =
    typeof status === 'string' && Object.hasOwn(messages, status)
      ? messages[status as keyof typeof messages]
      : undefined

  return (
    <section className="container py-12 md:py-20">
      <header className="mb-7">
        <p className="eyebrow">Order Details</p>
        <h1 className="page-title">주문 상세</h1>
      </header>
      <div className="grid max-w-3xl justify-items-stretch gap-5">
        {message && (
          <p className="notice toast" role="status">
            {message}
          </p>
        )}
        <OrderSummary order={order} />
        <div className="button-row">
          <Link className="button-outline" href="/account/orders">
            주문 내역으로 돌아가기
          </Link>
          {order.status === 'paid' && (
            <form action={cancelOwnOrder.bind(null, order.id)}>
              <PendingButton
                className="button-outline"
                confirm="이 주문을 취소할까요?"
              >
                주문 취소
              </PendingButton>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
