'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'
import type { CheckoutFormState } from './actions'
import type { ShippingDetails } from './types'

type Props = {
  action: (
    state: CheckoutFormState,
    formData: FormData,
  ) => Promise<CheckoutFormState>
  defaults: ShippingDetails
}

export function CheckoutForm({ action, defaults }: Props) {
  const [state, formAction, pending] = useActionState(action, { message: '' })
  const [shipping, setShipping] = useState(defaults)

  return (
    <form action={formAction} className="grid gap-4" aria-busy={pending}>
      <fieldset className="grid min-w-0 gap-4">
        <legend className="section-small-title">배송 정보</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="field">
            받는 분
            <input
              autoComplete="shipping name"
              name="shippingName"
              maxLength={120}
              required
              value={shipping.name}
              onChange={(event) =>
                setShipping({ ...shipping, name: event.target.value })
              }
            />
          </label>
          <label className="field">
            연락처
            <input
              autoComplete="shipping tel"
              type="tel"
              name="shippingPhone"
              maxLength={30}
              required
              value={shipping.phone}
              onChange={(event) =>
                setShipping({ ...shipping, phone: event.target.value })
              }
            />
          </label>
        </div>
        <label className="field">
          배송 주소
          <input
            autoComplete="shipping street-address"
            name="shippingAddress"
            maxLength={300}
            required
            value={shipping.address}
            onChange={(event) =>
              setShipping({ ...shipping, address: event.target.value })
            }
          />
        </label>
      </fieldset>
      <p className="text-sm text-[var(--muted)]">
        모의 결제로 실제 결제나 배송은 진행되지 않습니다.
      </p>
      {state.message && (
        <p className="notice toast" role="alert">
          {state.message}
        </p>
      )}
      {state.refresh ? (
        <div className="flex flex-wrap gap-2">
          <button
            className="button"
            type="button"
            onClick={() => window.location.reload()}
          >
            최신 주문 확인
          </button>
          <Link className="button-outline" href="/cart">
            장바구니로 돌아가기
          </Link>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <button
            className="button"
            type="submit"
            name="scenario"
            value="success"
            disabled={pending}
          >
            {pending ? '처리 중…' : '모의 결제하기'}
          </button>
          <button
            className="button-outline"
            type="submit"
            name="scenario"
            value="failure"
            disabled={pending}
          >
            결제 실패 테스트
          </button>
        </div>
      )}
    </form>
  )
}
