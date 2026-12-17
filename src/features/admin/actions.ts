'use server'

import { revalidatePath } from 'next/cache'
import { notFound, redirect } from 'next/navigation'
import { requireAdmin } from '@/features/auth/session'
import { getSql } from '@/lib/db'
import {
  parseInteger,
  parseProduct,
  readFormText,
  type ProductFormState,
} from './product-form-data'
import { cancelOrder } from '@/features/orders/cancel'
import { isUuid } from '@/features/orders/types'
import { nextOrderStatus } from './status'

export async function saveProduct(
  productId: string | null,
  _state: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin()
  if (productId !== null && !isUuid(productId)) notFound()

  const parsed = parseProduct(formData, productId === null)
  if (!parsed.product) return { values: parsed.values, message: parsed.message }

  const sql = getSql()
  const product = parsed.product
  let saved: { id: string; slug: string } | undefined

  try {
    if (productId === null) {
      const [row] = await sql<{ id: string; slug: string }[]>`
        insert into sillage.products (
          slug, family_slug, brand, name, description, volume_ml, price_krw, stock,
          top_notes, middle_notes, base_notes, seasons, longevity, image_url, source_url, is_active
        ) values (
          ${product.slug}, ${product.family}, ${product.brand}, ${product.name}, ${product.description},
          ${product.volume}, ${product.price}, ${product.stock}, ${product.topNotes},
          ${product.middleNotes}, ${product.baseNotes}, ${product.seasons}, ${product.longevity},
          ${product.imageUrl}, ${product.sourceUrl}, false
        )
        on conflict (slug) do nothing
        returning id, slug
      `
      saved = row
    } else {
      const [row] = await sql<{ id: string; slug: string }[]>`
        update sillage.products
        set family_slug = ${product.family}, brand = ${product.brand},
          name = ${product.name}, description = ${product.description},
          volume_ml = ${product.volume}, price_krw = ${product.price},
          top_notes = ${product.topNotes}, middle_notes = ${product.middleNotes},
          base_notes = ${product.baseNotes}, seasons = ${product.seasons},
          longevity = ${product.longevity}, image_url = ${product.imageUrl},
          source_url = ${product.sourceUrl}
        where id = ${productId} and deleted_at is null
        returning id, slug
      `
      saved = row
    }
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === '23503') {
      return {
        values: parsed.values,
        message: '등록된 향 계열을 선택해 주세요.',
      }
    }
    throw error
  }

  if (!saved) {
    if (productId !== null) notFound()
    return { values: parsed.values, message: '이미 사용한 상품 주소입니다.' }
  }
  refreshProduct(saved.id, saved.slug)
  redirect(
    `/admin/products/${saved.id}/edit?notice=${productId ? 'saved' : 'created'}`,
  )
}

export async function updateStock(productId: string, formData: FormData) {
  await requireAdmin()
  if (!isUuid(productId)) notFound()

  const desired = parseInteger(readFormText(formData, 'stock'), 0)
  const expected = parseInteger(readFormText(formData, 'expected'), 0)
  const editUrl = `/admin/products/${productId}/edit`
  if (desired === null || expected === null)
    redirect(`${editUrl}?notice=invalid-stock`)

  const sql = getSql()
  // 주문 이후 재고가 바뀌었다면 예전 수량으로 덮어쓰지 않습니다.
  const [product] = await sql<{ slug: string }[]>`
    update sillage.products
    set stock = ${desired}
    where id = ${productId} and deleted_at is null and stock = ${expected}
    returning slug
  `
  if (product) refreshProduct(productId, product.slug)
  redirect(`${editUrl}?notice=${product ? 'stock-saved' : 'stock-changed'}`)
}

export async function updateVisibility(productId: string, formData: FormData) {
  await requireAdmin()
  if (!isUuid(productId)) notFound()

  const expected = readFormText(formData, 'visible')
  const editUrl = `/admin/products/${productId}/edit`
  if (expected !== 'true' && expected !== 'false') notFound()

  const wasVisible = expected === 'true'
  const sql = getSql()
  const [product] = await sql<{ slug: string }[]>`
    update sillage.products
    set is_active = ${!wasVisible}
    where id = ${productId} and deleted_at is null and is_active = ${wasVisible}
    returning slug
  `
  if (product) refreshProduct(productId, product.slug)
  redirect(
    `${editUrl}?notice=${product ? 'visibility-saved' : 'visibility-changed'}`,
  )
}

export async function deleteProduct(productId: string): Promise<never> {
  await requireAdmin()
  if (!isUuid(productId)) notFound()

  // 주문 품목과 연결된 상품 ID를 보존하고 카탈로그에서는 숨깁니다.
  const [product] = await getSql()<{ slug: string }[]>`
    update sillage.products set deleted_at = now(), is_active = false
    where id = ${productId} and deleted_at is null
    returning slug
  `
  if (product) refreshProduct(productId, product.slug)
  redirect('/admin/products?notice=deleted')
}

export async function advanceOrder(orderId: string, formData: FormData) {
  await requireAdmin()
  if (!isUuid(orderId)) notFound()

  const expected = readFormText(formData, 'status')
  const next = nextOrderStatus(expected)
  const detail = `/admin/orders/${orderId}`
  if (!next) redirect(`${detail}?notice=order-changed`)

  // 동시에 누르더라도 현재 단계가 일치할 때만 상태를 바꿉니다.
  const [order] = await getSql()<{ id: string }[]>`
    update sillage.orders
    set status = ${next}
    where id = ${orderId} and status = ${expected}
    returning id
  `
  if (order) refreshOrder(orderId)
  redirect(`${detail}?notice=${order ? 'order-saved' : 'order-changed'}`)
}

export async function adminCancelOrder(orderId: string): Promise<never> {
  await requireAdmin()
  if (!isUuid(orderId)) notFound()

  const cancelled = await cancelOrder(orderId, {})
  if (cancelled === 'cancelled') {
    refreshOrder(orderId)
    revalidatePath('/')
    revalidatePath('/perfumes')
    revalidatePath('/perfumes/[slug]', 'page')
    revalidatePath('/cart')
    revalidatePath('/checkout')
    revalidatePath('/quiz')
  }
  redirect(
    `/admin/orders/${orderId}?notice=${cancelled === 'cancelled' ? 'cancelled' : 'order-changed'}`,
  )
}

function refreshOrder(orderId: string) {
  revalidatePath('/admin')
  revalidatePath('/admin/orders')
  revalidatePath(`/admin/orders/${orderId}`)
  revalidatePath('/admin/members/[id]', 'page')
  revalidatePath('/account/orders')
  revalidatePath(`/account/orders/${orderId}`)
  revalidatePath(`/checkout/complete/${orderId}`)
}

function refreshProduct(id: string, slug: string) {
  revalidatePath('/')
  revalidatePath('/admin')
  revalidatePath('/admin/products')
  revalidatePath(`/admin/products/${id}/edit`)
  revalidatePath('/perfumes')
  revalidatePath(`/perfumes/${slug}`)
  revalidatePath('/reviews')
  revalidatePath('/cart')
  revalidatePath('/checkout')
  revalidatePath('/quiz')
}
