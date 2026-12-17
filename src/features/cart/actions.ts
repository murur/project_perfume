'use server'

import { revalidatePath } from 'next/cache'
import { redirect, RedirectType } from 'next/navigation'
import { requireUser } from '@/features/auth/session'
import { isUuid } from '@/features/orders/types'
import { getSql } from '@/lib/db'
import { MAX_CART_QUANTITY, type CartStatus } from './types'

type CartMode = 'add' | 'update' | 'remove' | 'clear'

function readQuantity(value: FormDataEntryValue | null, mode: CartMode) {
  if (mode === 'remove' || mode === 'clear') return 0
  if (value === null && mode === 'add') return 1
  if (typeof value !== 'string' || !/^[1-9][0-9]*$/.test(value)) return null
  const quantity = Number(value)
  return Number.isSafeInteger(quantity) && quantity <= MAX_CART_QUANTITY
    ? quantity
    : null
}

async function mutateCart(formData: FormData, mode: CartMode) {
  const slug = formData.get('productSlug')
  const destination =
    mode === 'add' &&
    typeof slug === 'string' &&
    slug.length <= 80 &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
      ? `/perfumes/${slug}`
      : '/cart'
  const user = await requireUser(destination)
  const productId = formData.get('productId')
  const quantity = readQuantity(formData.get('quantity'), mode)
  const command =
    mode === 'clear'
      ? { mode }
      : isUuid(productId) && quantity !== null
        ? { mode, productId, quantity }
        : null
  if (!command) redirect('/cart?status=invalid')

  let status: CartStatus
  try {
    status = await getSql().begin(async (tx): Promise<CartStatus> => {
      // 장바구니 변경과 주문에서 같은 사용자 행을 먼저 잠급니다.
      const [active] = await tx`
        select id from sillage.users where id = ${user.id} and status = 'active' for update
      `
      if (!active) return 'inactive'

      if (command.mode === 'clear') {
        await tx`delete from sillage.cart_items where user_id = ${user.id}`
        return 'cleared'
      }
      const { productId, quantity } = command

      if (mode === 'remove') {
        await tx`delete from sillage.cart_items where user_id = ${user.id} and product_id = ${productId}`
        return 'removed'
      }

      const [product] = await tx<{ stock: number; isActive: boolean }[]>`
        select stock, is_active as "isActive"
        from sillage.products where id = ${productId} and deleted_at is null for share
      `
      if (!product?.isActive) return 'unavailable'

      const [line] = await tx<{ quantity: number }[]>`
        select quantity from sillage.cart_items
        where user_id = ${user.id} and product_id = ${productId}
      `
      if (mode === 'update' && !line) return 'invalid'

      const newQuantity =
        mode === 'add' ? (line?.quantity ?? 0) + quantity : quantity
      if (newQuantity > MAX_CART_QUANTITY) return 'limit'
      if (newQuantity > product.stock) return 'unavailable'

      await tx`
        insert into sillage.cart_items (user_id, product_id, quantity)
        values (${user.id}, ${productId}, ${newQuantity})
        on conflict (user_id, product_id) do update set quantity = excluded.quantity
      `
      return mode === 'add' ? 'added' : 'updated'
    })
  } catch (error) {
    console.error('장바구니 변경 오류', error)
    status = 'failed'
  }

  revalidatePath('/(store)', 'layout')
  redirect(
    `/cart?status=${status}`,
    mode === 'add' ? RedirectType.push : RedirectType.replace,
  )
}

export async function addToCart(formData: FormData) {
  await mutateCart(formData, 'add')
}

export async function updateCartQuantity(formData: FormData) {
  await mutateCart(formData, 'update')
}

export async function removeFromCart(formData: FormData) {
  await mutateCart(formData, 'remove')
}

export async function clearCart(formData: FormData) {
  await mutateCart(formData, 'clear')
}
