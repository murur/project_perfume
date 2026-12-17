'use server'

import { revalidatePath } from 'next/cache'
import { notFound, redirect, RedirectType } from 'next/navigation'
import { requireUser } from '@/features/auth/session'
import { MAX_CART_QUANTITY } from '@/features/cart/types'
import { cancelOrder } from './cancel'
import { placeOrder } from './checkout'
import { isUuid, type CheckoutQuoteLine, type ShippingDetails } from './types'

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
  inactive: {
    message: '현재 계정 상태에서는 주문할 수 없습니다.',
    refresh: true,
  },
} satisfies Record<string, CheckoutFormState>

function readShipping(formData: FormData): ShippingDetails | string {
  const read = (key: string) => {
    const value = formData.get(key)
    return typeof value === 'string' ? value.trim() : ''
  }
  const name = read('shippingName')
  const phone = read('shippingPhone')
  const address = read('shippingAddress')

  if (
    !name ||
    name.length > 120 ||
    Array.from(name).length > 60 ||
    /\p{Cc}/u.test(name)
  ) {
    return '받는 분 이름을 1~60자로 입력해 주세요.'
  }
  const phoneDigits = phone.replace(/\D/g, '')
  if (
    phone.length > 30 ||
    !/^\+?[0-9 ()-]+$/.test(phone) ||
    !/^\d{7,15}$/.test(phoneDigits)
  ) {
    return '받는 분 연락처를 확인해 주세요.'
  }
  if (!address || address.length > 300 || /\p{Cc}/u.test(address)) {
    return '배송 주소를 1~300자로 입력해 주세요.'
  }
  return { name, phone, address }
}

function refreshOrderPaths(orderId: string) {
  revalidatePath('/(store)', 'layout')
  revalidatePath('/admin')
  revalidatePath('/admin/orders')
  revalidatePath(`/admin/orders/${orderId}`)
  revalidatePath('/admin/products')
}

export async function submitCheckout(
  key: string,
  quote: CheckoutQuoteLine[],
  checkoutUrl: string,
  _previousState: CheckoutFormState,
  formData: FormData,
): Promise<CheckoutFormState> {
  const user = await requireUser(checkoutUrl)
  const scenario = formData.get('scenario')
  const validQuote =
    Array.isArray(quote) &&
    quote.every(
      (line) =>
        line &&
        isUuid(line.productId) &&
        Number.isInteger(line.quantity) &&
        line.quantity >= 1 &&
        line.quantity <= MAX_CART_QUANTITY &&
        Number.isInteger(line.unitPriceKrw) &&
        line.unitPriceKrw > 0,
    )
  if (
    !isUuid(key) ||
    !validQuote ||
    (scenario !== 'success' && scenario !== 'failure')
  ) {
    return { message: '결제 화면을 다시 열어 주세요.', refresh: true }
  }

  const shipping = readShipping(formData)
  if (typeof shipping === 'string') return { message: shipping }

  let result
  try {
    result = await placeOrder(user.id, key, quote, scenario, shipping)
  } catch (error) {
    console.error('모의 주문 처리 오류', error)
    return {
      message:
        '주문을 처리하지 못했습니다. 잠시 후 같은 화면에서 다시 시도해 주세요.',
    }
  }
  if ('error' in result) return checkoutErrors[result.error]

  refreshOrderPaths(result.orderId)
  redirect(`/checkout/complete/${result.orderId}`)
}

export async function cancelOwnOrder(orderId: string) {
  if (!isUuid(orderId)) notFound()
  const destination = `/account/orders/${orderId}`
  const user = await requireUser(destination)
  let status: 'cancelled' | 'unchanged' | 'failed' = 'failed'
  try {
    status = await cancelOrder(orderId, { memberId: user.id })
  } catch (error) {
    console.error('주문 취소 오류', error)
  }
  if (status === 'cancelled') refreshOrderPaths(orderId)
  redirect(`${destination}?status=${status}`, RedirectType.replace)
}
