'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import type { CheckoutFormState } from './actions'

type Props = {
  action: (
    state: CheckoutFormState,
    formData: FormData,
  ) => Promise<CheckoutFormState>
}

export function CheckoutForm({ action }: Props) {
  const [state, formAction, pending] = useActionState(action, { message: '' })

  return (
    <form action={formAction} className="grid gap-4">
      <p className="text-sm text-[var(--muted,#645548)]">
        결제 수단과 배송 정보는 입력하지 않습니다.
      </p>
      {state.message && (
        <p className="notice" role="alert">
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
            name="scenario"
            value="success"
            disabled={pending}
          >
            {pending ? '처리 중…' : '모의 결제하기'}
          </button>
          <button
            className="button-outline"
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
