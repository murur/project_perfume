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
        where id = ${productId}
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
    where id = ${productId} and stock = ${expected}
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
    where id = ${productId} and is_active = ${wasVisible}
    returning slug
  `
  if (product) refreshProduct(productId, product.slug)
  redirect(
    `${editUrl}?notice=${product ? 'visibility-saved' : 'visibility-changed'}`,
  )
}

export async function advanceOrder(orderId: string, formData: FormData) {
  await requireAdmin()
  if (!isUuid(orderId)) notFound()

  const expected = readFormText(formData, 'status')
  const next = nextOrderStatus(expected)
  if (!next) redirect('/admin/orders?notice=order-changed')

  const sql = getSql()
  // 동시에 누르더라도 화면에 표시된 상태에서 한 단계만 이동합니다.
  const [order] = await sql<{ id: string }[]>`
    update sillage.orders
    set status = ${next}
    where id = ${orderId} and status = ${expected}
    returning id
  `
  if (order) {
    revalidatePath('/admin/orders')
    revalidatePath('/account/orders')
    revalidatePath(`/account/orders/${orderId}`)
    revalidatePath(`/checkout/complete/${orderId}`)
  }
  redirect(
    `/admin/orders?notice=${order ? 'order-saved' : 'order-changed'}#order-${orderId}`,
  )
}

function refreshProduct(id: string, slug: string) {
  revalidatePath('/')
  revalidatePath('/admin/products')
  revalidatePath(`/admin/products/${id}/edit`)
  revalidatePath('/perfumes')
  revalidatePath(`/perfumes/${slug}`)
  revalidatePath('/cart')
  revalidatePath('/checkout')
  revalidatePath('/quiz')
}
