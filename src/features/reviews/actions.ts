'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireUser } from '@/features/auth/session'
import { getSql } from '@/lib/db'
import type { ReviewFormState } from './types'

export async function saveReview(
  _previousState: ReviewFormState,
  formData: FormData,
): Promise<ReviewFormState> {
  const productSlug = formData.get('productSlug')
  if (
    typeof productSlug !== 'string' ||
    productSlug.length > 80 ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(productSlug)
  ) {
    return { message: '후기를 작성할 향수를 다시 선택해 주세요.' }
  }

  const user = await requireUser(
    `/reviews?product=${encodeURIComponent(productSlug)}`,
  )

  const rating = formData.get('rating')
  if (typeof rating !== 'string' || !/^[1-5]$/.test(rating)) {
    return { message: '별점을 1점부터 5점 사이에서 선택해 주세요.' }
  }

  const value = formData.get('body')
  const body = typeof value === 'string' ? value.trim() : ''
  const length = body.length > 2000 ? 1001 : Array.from(body).length
  if (length < 10 || length > 1000 || body.includes('\0')) {
    return { message: '후기는 10~1,000자로 입력해 주세요.' }
  }

  const result = await getSql().begin(async (tx) => {
    // 계정 탈퇴나 정지와 후기 저장이 가로지르지 않도록 계정 상태를 다시 확인합니다.
    const [activeUser] =
      await tx`select id from sillage.users where id = ${user.id} and status = 'active' for update`
    if (!activeUser) return false

    const [product] = await tx<{ id: string }[]>`
      select id from sillage.products where slug = ${productSlug} and is_active for share
    `
    if (!product) return false

    // 작성자 ID는 세션에서 읽고, 같은 작성자와 향수의 후기만 수정합니다.
    await tx`
      insert into sillage.reviews (user_id, product_id, rating, body)
      values (${user.id}, ${product.id}, ${Number(rating)}, ${body})
      on conflict (user_id, product_id) do update
      set rating = excluded.rating, body = excluded.body, updated_at = now()
    `
    return true
  })

  if (!result) return { message: '판매 중인 향수를 선택해 주세요.' }

  revalidatePath('/reviews')
  revalidatePath('/account/reviews')
  revalidatePath(`/perfumes/${productSlug}`)
  redirect(
    `/reviews?product=${encodeURIComponent(productSlug)}&saved=1#review-list`,
  )
}
