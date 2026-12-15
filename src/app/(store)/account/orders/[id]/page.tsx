import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireUser } from '@/features/auth/session'
import { OrderSummary } from '@/features/orders/order-summary'
import { getOwnedOrder } from '@/features/orders/queries'

export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await requireUser()
  const { id } = await params
  const order = await getOwnedOrder(user.id, id)
  if (!order) notFound()

  return (
    <section className="container py-12 md:py-20">
      <header className="mb-7">
        <p className="eyebrow">Order Details</p>
        <h1 className="page-title">주문 상세</h1>
      </header>
      <div className="grid max-w-3xl justify-items-stretch gap-5">
        <OrderSummary order={order} />
        <Link
          className="button-outline justify-self-start"
          href="/account/orders"
        >
          주문 내역으로 돌아가기
        </Link>
      </div>
    </section>
  )
}
