'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireUser } from '@/features/auth/session'
import { placeOrder } from './checkout'
import { isUuid, type CheckoutQuoteLine } from './types'

export type CheckoutFormState = { message: string; refresh?: boolean }

const checkoutErrors = {
  empty: {
    message: '장바구니가 비어 있습니다. 상품을 먼저 담아 주세요.',
    refresh: true,
  },
  stock: {
    message: '품절 또는 판매 종료된 향수가 있습니다. 장바구니를 확인해 주세요.',
    refresh: true,
  },
  changed: {
    message:
      '장바구니의 상품, 수량 또는 가격이 변경되었습니다. 주문을 다시 확인해 주세요.',
    refresh: true,
  },
  declined: {
    message: '모의 결제가 실패했습니다. 장바구니는 그대로 유지됩니다.',
  },
  total: {
    message: '주문 가능한 금액을 초과했습니다. 장바구니의 수량을 줄여 주세요.',
    refresh: true,
  },
} satisfies Record<string, CheckoutFormState>

export async function submitCheckout(
  key: string,
  quote: CheckoutQuoteLine[],
  _previousState: CheckoutFormState,
  formData: FormData,
): Promise<CheckoutFormState> {
  const user = await requireUser()
  const scenario = formData.get('scenario')
  if (!isUuid(key) || (scenario !== 'success' && scenario !== 'failure')) {
    return { message: '결제 화면을 다시 열어 주세요.', refresh: true }
  }

  let result
  try {
    result = await placeOrder(user.id, key, quote, scenario)
  } catch (error) {
    console.error('모의 주문 처리 오류', error)
    return {
      message:
        '주문을 처리하지 못했습니다. 잠시 후 같은 화면에서 다시 시도해 주세요.',
    }
  }
  if ('error' in result) return checkoutErrors[result.error]

  revalidatePath('/cart')
  revalidatePath('/checkout')
  revalidatePath('/perfumes')
  revalidatePath('/perfumes/[slug]', 'page')
  revalidatePath('/account/orders')
  revalidatePath('/admin/orders')
  redirect(`/checkout/complete/${result.orderId}`)
}
