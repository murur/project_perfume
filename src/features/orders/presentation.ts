import type { OrderStatus } from './types'

const priceFormatter = new Intl.NumberFormat('ko-KR')
const dateFormatter = new Intl.DateTimeFormat('ko-KR', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Seoul',
})

export const orderStatusLabels: Record<OrderStatus, string> = {
  paid: '모의 결제 완료',
  preparing: '상품 준비 중',
  shipped: '배송 중',
  delivered: '배송 완료',
  cancelled: '주문 취소',
}

export function formatKrw(amount: number) {
  return `${priceFormatter.format(amount)}원`
}

export function formatOrderDate(date: Date) {
  return dateFormatter.format(date)
}
