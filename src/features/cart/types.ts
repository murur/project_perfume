export const MAX_CART_QUANTITY = 10

export type CartLine = {
  productId: string
  slug: string
  name: string
  brand: string
  volumeMl: number
  unitPriceKrw: number
  stock: number
  isActive: boolean
  quantity: number
}

export const cartMessages = {
  added: '장바구니에 향수를 담았습니다.',
  updated: '수량을 변경했습니다.',
  removed: '상품을 삭제했습니다.',
  cleared: '장바구니를 비웠습니다.',
  invalid: '상품과 수량을 다시 확인해 주세요.',
  limit: '향수 한 종류는 최대 10개까지 담을 수 있습니다.',
  unavailable: '판매가 종료되었거나 남은 재고가 부족합니다.',
  inactive: '현재 계정 상태에서는 장바구니를 변경할 수 없습니다.',
  failed: '장바구니를 변경하지 못했습니다. 잠시 후 다시 시도해 주세요.',
} as const

export type CartStatus = keyof typeof cartMessages

export function canOrderLine(line: CartLine) {
  return line.isActive && line.stock >= line.quantity
}
