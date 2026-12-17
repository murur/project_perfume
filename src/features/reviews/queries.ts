import 'server-only'

import { getSql, hasDatabase } from '@/lib/db'
import type { OwnReview, Review, ReviewProduct } from './types'

const pageSize = 20
const recentProductLimit = 6

export async function listReviewProducts(): Promise<ReviewProduct[]> {
  if (!hasDatabase()) return []

  return getSql()<ReviewProduct[]>`
    select slug, name, brand from sillage.products
    where is_active
    order by brand, name, slug
  `
}

async function findReviews(
  filter: { slug?: string; productId?: string },
  limit: number,
  offset: number,
) {
  const sql = getSql()
  const byProduct = filter.productId
    ? sql`and p.id = ${filter.productId}`
    : filter.slug
      ? sql`and p.slug = ${filter.slug}`
      : sql``

  return sql<(Review & { total: number; average: number })[]>`
    select r.id, p.slug as "productSlug", p.name as "productName", p.brand as "productBrand",
      left(u.name, 1) || '***' as "authorLabel", r.rating, r.body, r.created_at as "createdAt",
      (count(*) over ())::int as total, (avg(r.rating) over ())::float8 as average
    from sillage.reviews r
    join sillage.products p on p.id = r.product_id
    join sillage.users u on u.id = r.user_id
    where p.is_active and not r.hidden and u.status <> 'deleted' ${byProduct}
    order by r.created_at desc, r.id desc
    limit ${limit} offset ${offset}
  `
}

function publicReview(row: Review): Review {
  const {
    id,
    productSlug,
    productName,
    productBrand,
    authorLabel,
    rating,
    body,
    createdAt,
  } = row
  return {
    id,
    productSlug,
    productName,
    productBrand,
    authorLabel,
    rating,
    body,
    createdAt,
  }
}

export async function listReviews(
  productSlug: string | undefined,
  page: number,
) {
  if (!hasDatabase()) return { reviews: [], hasNext: false }

  const rows = await findReviews(
    { slug: productSlug },
    pageSize + 1,
    (page - 1) * pageSize,
  )
  return {
    reviews: rows.slice(0, pageSize).map(publicReview),
    hasNext: rows.length > pageSize,
  }
}

export async function getProductReviews(productId: string): Promise<{
  reviews: Review[]
  total: number
  average: number | null
}> {
  if (!hasDatabase()) return { reviews: [], total: 0, average: null }

  const rows = await findReviews({ productId }, recentProductLimit, 0)
  return {
    reviews: rows.map(publicReview),
    total: rows[0]?.total ?? 0,
    average: rows[0]?.average ?? null,
  }
}

export async function getOwnReview(
  userId: string,
  slug: string,
): Promise<OwnReview | null> {
  if (!hasDatabase()) return null

  const [review] = await getSql()<OwnReview[]>`
    select r.rating, r.body from sillage.reviews r
    join sillage.products p on p.id = r.product_id
    where r.user_id = ${userId} and p.slug = ${slug} and p.is_active
  `
  return review ?? null
}

export function listOwnReviews(userId: string) {
  const sql = getSql()
  return sql<
    (Pick<Review, 'id' | 'productSlug' | 'productName' | 'rating' | 'body'> & {
      published: boolean
      productAvailable: boolean
    })[]
  >`
    select r.id, r.rating, r.body, p.slug as "productSlug", p.name as "productName",
      (p.is_active and not r.hidden) as published, p.is_active as "productAvailable"
    from sillage.reviews r
    join sillage.products p on p.id = r.product_id
    where r.user_id = ${userId}
    order by r.updated_at desc, r.id desc
  `
}
