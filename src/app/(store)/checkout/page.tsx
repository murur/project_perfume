import { randomUUID } from 'node:crypto'
import Link from 'next/link'
import { requireUser } from '@/features/auth/session'
import { listCartLines } from '@/features/cart/queries'
import { canOrderLine } from '@/features/cart/types'
import { submitCheckout } from '@/features/orders/actions'
import { CheckoutForm } from '@/features/orders/checkout-form'
import { formatKrw } from '@/features/orders/presentation'
import { isUuid } from '@/features/orders/types'

type Props = {
  searchParams: Promise<{
    selected?: string | string[]
    item?: string | string[]
  }>
}

export default async function CheckoutPage({ searchParams }: Props) {
  const { selected, item } = await searchParams
  const hasSelection = selected !== undefined || item !== undefined
  const requested = typeof item === 'string' ? [item] : (item ?? [])
  const productIds = new Set(requested.map((id) => id.toLowerCase()))
  const validSelection =
    (selected === undefined || selected === '1') &&
    requested.length > 0 &&
    productIds.size === requested.length &&
    requested.every(isUuid)
  const checkoutParams = new URLSearchParams({ selected: '1' })
  if (validSelection)
    for (const id of productIds) checkoutParams.append('item', id)
  const checkoutUrl =
    hasSelection && validSelection ? `/checkout?${checkoutParams}` : '/checkout'
  const user = await requireUser(checkoutUrl)
  const cart = await listCartLines(user.id)
  const lines = hasSelection
    ? cart.filter((line) => productIds.has(line.productId))
    : cart
  const selectionChanged =
    hasSelection && (!validSelection || lines.length !== productIds.size)
  const total = lines.reduce(
    (sum, line) => sum + line.unitPriceKrw * line.quantity,
    0,
  )
  const blocked =
    selectionChanged ||
    !lines.length ||
    lines.some((line) => !canOrderLine(line))
  const quote = lines.map(({ productId, quantity, unitPriceKrw }) => ({
    productId,
    quantity,
    unitPriceKrw,
  }))

  return (
    <section className="container py-12 md:py-20">
      <header className="mb-7">
        <p className="eyebrow">Checkout</p>
        <h1 className="page-title">주문 확인</h1>
      </header>

      <div className="form-panel grid max-w-3xl gap-5">
        {!!lines.length && (
          <>
            <ul
              className="divide-y divide-[var(--line)]"
              aria-label="주문 상품"
            >
              {lines.map((line) => (
                <li
                  key={line.productId}
                  className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-3 first:pt-0"
                >
                  <div>
                    <p className="font-medium">{line.name}</p>
                    <p className="text-sm text-[var(--muted)]">
                      {line.volumeMl} ml · {formatKrw(line.unitPriceKrw)} ×{' '}
                      {line.quantity}개
                    </p>
                  </div>
                  <p className="tabular-nums">
                    {formatKrw(line.unitPriceKrw * line.quantity)}
                  </p>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] bg-[var(--panel)] p-3">
              <p className="font-medium">모의 결제 금액</p>
              <p className="text-lg font-semibold tabular-nums">
                {formatKrw(total)}
              </p>
            </div>
          </>
        )}

        {blocked ? (
          <div className="grid justify-items-start gap-3">
            <p className="notice">
              {selectionChanged
                ? '장바구니에서 주문할 상품을 다시 선택해 주세요.'
                : lines.length
                  ? '주문할 수 없는 상품이 있습니다.'
                  : '장바구니가 비어 있습니다.'}
            </p>
            <Link className="button" href="/cart">
              장바구니 확인
            </Link>
          </div>
        ) : (
          <CheckoutForm
            action={submitCheckout.bind(null, randomUUID(), quote, checkoutUrl)}
            defaults={{
              name: user.name,
              phone: user.phone,
              address: user.address,
            }}
          />
        )}
      </div>
    </section>
  )
}
