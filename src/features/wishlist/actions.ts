'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireUser } from '@/features/auth/session'
import { formText } from '@/features/auth/validation'
import { isUuid } from '@/features/orders/types'
import { getSql } from '@/lib/db'

export async function saveWishlist(form: FormData) {
  const productId = formText(form, 'productId')
  const productSlug = formText(form, 'productSlug')
  const operation = form.get('operation')
  const returnToList = form.get('from') === 'wishlist'
  const listPath = '/account/wishlist'
  const back = returnToList ? listPath : `/perfumes/${productSlug}`
  const user = await requireUser(back)
  if (!isUuid(productId) || (operation !== 'add' && operation !== 'remove'))
    redirect(listPath)

  const slug = await getSql().begin(async (tx) => {
    const [member] = await tx`
      select id from sillage.users where id = ${user.id} and status = 'active' for update
    `
    if (!member) return null

    const [product] = await tx<{ slug: string; available: boolean }[]>`
      select slug, is_active and deleted_at is null as available
      from sillage.products where id = ${productId} for share
    `
    if (!product) return null
    if (operation === 'remove') {
      await tx`delete from sillage.wishlist where user_id = ${user.id} and product_id = ${productId}`
    } else if (product.available) {
      await tx`
        insert into sillage.wishlist (user_id, product_id) values (${user.id}, ${productId})
        on conflict (user_id, product_id) do nothing
      `
    }
    return product.available ? product.slug : null
  })

  revalidatePath(listPath)
  if (slug) revalidatePath(`/perfumes/${slug}`)
  redirect(returnToList || !slug ? listPath : `/perfumes/${slug}`)
}
