import Link from 'next/link'
import { requireUser } from '@/features/auth/session'
import { removeFromCart, updateCartQuantity } from '@/features/cart/actions'
import { listCartLines } from '@/features/cart/queries'
import {
  canOrderLine,
  cartMessages,
  MAX_CART_QUANTITY,
  type CartStatus,
} from '@/features/cart/types'
import { formatKrw } from '@/features/orders/presentation'

type Props = { searchParams: Promise<{ status?: string | string[] }> }

export default async function CartPage({ searchParams }: Props) {
  const user = await requireUser()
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
  const hasUnavailable = lines.some((line) => !canOrderLine(line))

  return (
    <section className="container py-12 md:py-20">
      <header className="mb-7">
        <p className="eyebrow">Shopping Bag</p>
        <h1 className="page-title">장바구니</h1>
      </header>

      {message && (
        <p className="notice mb-5" role="status">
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
                  <div>
                    <p className="text-sm text-[var(--muted)]">{line.brand}</p>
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
                      <button className="button-outline" type="submit">
                        수량 변경
                      </button>
                    </form>
                  )}
                  <form action={removeFromCart}>
                    <input
                      type="hidden"
                      name="productId"
                      value={line.productId}
                    />
                    <button
                      className="button-outline"
                      type="submit"
                      aria-label={`${line.name} 삭제`}
                    >
                      삭제
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>

          <aside className="form-panel grid gap-4" aria-label="예상 결제 금액">
            <div className="flex flex-wrap justify-between gap-2 rounded-[var(--radius-md)] bg-[var(--panel)] p-3">
              <h2 className="font-medium">상품 합계</h2>
              <p className="font-semibold tabular-nums">{formatKrw(total)}</p>
            </div>
            {hasUnavailable ? (
              <p className="notice">
                재고가 부족하거나 판매가 끝난 상품을 변경해 주세요.
              </p>
            ) : (
              <Link className="button" href="/checkout">
                주문하기
              </Link>
            )}
            <Link className="button-outline" href="/perfumes">
              쇼핑 계속하기
            </Link>
          </aside>
        </div>
      )}
    </section>
  )
}
