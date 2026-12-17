import 'server-only'

import type { TransactionSql } from 'postgres'

// 호출자는 회원 행을 먼저 잠급니다. 주문의 상품·금액·상태 기록은 보존합니다.
export async function anonymizeMember(tx: TransactionSql, userId: string) {
  await tx`
    update sillage.users set status = 'deleted', name = '탈퇴 회원',
      email = 'deleted-' || gen_random_uuid()::text || '@example.invalid',
      username = 'member-' || replace(id::text, '-', ''),
      password_hash = 'deleted', phone = '', address = ''
    where id = ${userId}
  `
  await tx`delete from sillage.sessions where user_id = ${userId}`
  await tx`delete from sillage.account_recovery where user_id = ${userId}`
  await tx`delete from sillage.cart_items where user_id = ${userId}`
  await tx`delete from sillage.reviews where user_id = ${userId}`
  await tx`delete from sillage.wishlist where user_id = ${userId}`
  await tx`
    update sillage.orders set shipping_name = null, shipping_phone = null, shipping_address = null
    where user_id = ${userId}
  `
}
