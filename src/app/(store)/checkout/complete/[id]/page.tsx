import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireUser } from '@/features/auth/session'
import { OrderSummary } from '@/features/orders/order-summary'
import { getOwnedOrder } from '@/features/orders/queries'
import { isUuid } from '@/features/orders/types'

export default async function CheckoutCompletePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  if (!isUuid(id)) notFound()
  const user = await requireUser(`/checkout/complete/${id}`)
  const order = await getOwnedOrder(user.id, id)
  if (!order) notFound()

  return (
    <section className="container py-12 md:py-20">
      <header className="mb-7">
        <p className="eyebrow">Order Confirmed</p>
        <h1 className="page-title">주문이 접수되었습니다</h1>
      </header>
      <div className="grid max-w-3xl gap-5">
        <OrderSummary order={order} />
        <div className="flex flex-wrap gap-2">
          <Link className="button" href={`/account/orders/${order.id}`}>
            주문 내역 보기
          </Link>
          <Link className="button-outline" href="/perfumes">
            향수 둘러보기
          </Link>
        </div>
      </div>
    </section>
  )
}
