import Link from 'next/link'
import { requireUser } from '@/features/auth/session'
import {
  clearCart,
  removeFromCart,
  updateCartQuantity,
} from '@/features/cart/actions'
import { listCartLines } from '@/features/cart/queries'
import {
  canOrderLine,
  cartMessages,
  MAX_CART_QUANTITY,
  type CartStatus,
} from '@/features/cart/types'
import { formatKrw } from '@/features/orders/presentation'
import { PendingButton } from '@/features/orders/pending-button'

type Props = { searchParams: Promise<{ status?: string | string[] }> }

export default async function CartPage({ searchParams }: Props) {
  const user = await requireUser('/cart')
  const { status } = await searchParams
  const lines = await listCartLines(user.id)
  const message =
    typeof status === 'string' && Object.hasOwn(cartMessages, status)
      ? cartMessages[status as CartStatus]
      : undefined
  const total = lines.reduce(
    (sum, line) => sum + line.unitPriceKrw * line.quantity,
    0,
  )
  const hasAvailable = lines.some(canOrderLine)

  return (
    <section className="container py-12 md:py-20">
      <header className="mb-7">
        <p className="eyebrow">Shopping Bag</p>
        <h1 className="page-title">장바구니</h1>
      </header>

      {message && (
        <p className="notice toast mb-5" role="status">
          {message}
        </p>
      )}

      {!lines.length ? (
        <div className="form-panel grid justify-items-start gap-4">
          <p>장바구니에 담긴 향수가 없습니다.</p>
          <Link className="button" href="/perfumes">
            향수 둘러보기
          </Link>
        </div>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <ul
            className="form-panel divide-y divide-[var(--line)]"
            aria-label="담긴 향수"
          >
            {lines.map((line) => (
              <li
                key={line.productId}
                className="grid gap-3 py-5 first:pt-0 last:pb-0"
              >
                <div className="flex flex-wrap justify-between gap-x-5 gap-y-2">
                  <div className="flex items-start gap-3">
                    <label className="mt-1 inline-flex min-h-7 min-w-7 items-start justify-center">
                      <input
                        type="checkbox"
                        name="item"
                        value={line.productId}
                        form="cart-selection"
                        defaultChecked={canOrderLine(line)}
                        disabled={!canOrderLine(line)}
                        className="size-5 accent-[var(--accent)]"
                      />
                      <span className="sr-only">
                        {line.name} 주문 상품으로 선택
                      </span>
                    </label>
                    <div>
                      <p className="text-sm text-[var(--muted)]">
                        {line.brand}
                      </p>
                      {line.isActive ? (
                        <Link
                          className="font-medium underline-offset-4 hover:underline"
                          href={`/perfumes/${line.slug}`}
                        >
                          {line.name}
                        </Link>
                      ) : (
                        <p className="font-medium">{line.name}</p>
                      )}
                      <p className="mt-1 text-sm text-[var(--muted)]">
                        {line.volumeMl} ml · {formatKrw(line.unitPriceKrw)}
                      </p>
                    </div>
                  </div>
                  <p className="font-semibold tabular-nums">
                    {formatKrw(line.unitPriceKrw * line.quantity)}
                  </p>
                </div>

                {!canOrderLine(line) && (
                  <p className="text-sm font-medium text-[var(--accent)]">
                    {line.isActive
                      ? `현재 재고 ${line.stock}개 · 수량 ${line.quantity}개`
                      : '판매 종료'}
                  </p>
                )}
                <div className="flex flex-wrap items-end gap-2">
                  {line.isActive && line.stock > 0 && (
                    <form
                      action={updateCartQuantity}
                      className="flex flex-wrap items-end gap-2"
                    >
                      <input
                        type="hidden"
                        name="productId"
                        value={line.productId}
                      />
                      <label className="field w-24">
                        수량<span className="sr-only"> · {line.name}</span>
                        <input
                          type="number"
                          name="quantity"
                          defaultValue={line.quantity}
                          min={1}
                          max={Math.min(line.stock, MAX_CART_QUANTITY)}
                          required
                        />
                      </label>
                      <PendingButton className="button-outline">
                        수량 변경
                      </PendingButton>
                    </form>
                  )}
                  <form action={removeFromCart}>
                    <input
                      type="hidden"
                      name="productId"
                      value={line.productId}
                    />
                    <PendingButton
                      className="button-outline"
                      label={`${line.name} 삭제`}
                    >
                      삭제
                    </PendingButton>
                  </form>
                </div>
              </li>
            ))}
          </ul>

          <aside className="form-panel grid gap-4" aria-label="예상 결제 금액">
            <div className="flex flex-wrap justify-between gap-2 rounded-[var(--radius-md)] bg-[var(--panel)] p-3">
              <h2 className="font-medium">전체 상품 합계</h2>
              <p className="font-semibold tabular-nums">{formatKrw(total)}</p>
            </div>
            {hasAvailable ? (
              <form id="cart-selection" action="/checkout" method="get">
                <input type="hidden" name="selected" value="1" />
                <button className="button" type="submit">
                  선택 상품 주문하기
                </button>
              </form>
            ) : (
              <p className="notice">
                주문 가능한 상품이 없습니다. 상품 수량과 재고를 확인해 주세요.
              </p>
            )}
            <form action={clearCart}>
              <PendingButton
                className="button-outline"
                confirm="장바구니의 상품을 모두 지울까요?"
              >
                장바구니 비우기
              </PendingButton>
            </form>
            <Link className="button-outline" href="/perfumes">
              쇼핑 계속하기
            </Link>
          </aside>
        </div>
      )}
    </section>
  )
}
