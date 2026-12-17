import Link from 'next/link'
import { notFound } from 'next/navigation'
import { addToCart } from '@/features/cart/actions'
import { RecentProducts } from '@/features/catalog/components/recent-products'
import { WishlistControl } from '@/features/wishlist/wishlist-control'
import { ProductPhoto } from '@/features/catalog/components/product-photo'
import { getProduct } from '@/features/catalog/queries'
import { formatPrice } from '@/features/catalog/types'
import { getProductReviews } from '@/features/reviews/queries'
import { ReviewList } from '@/features/reviews/review-list'
import type { Metadata } from 'next'
import { connection } from 'next/server'
import { cache } from 'react'

const readProduct = cache(getProduct)

export async function generateMetadata({
  params,
}: PageProps<'/perfumes/[slug]'>): Promise<Metadata> {
  await connection()
  const { slug } = await params
  const product = await readProduct(slug)
  return product
    ? { title: product.name, description: product.description }
    : { title: '향수 상세' }
}

function validSource(source: string | null) {
  if (!source) return null
  try {
    const url = new URL(source)
    return url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}

export default async function ProductPage({
  params,
}: PageProps<'/perfumes/[slug]'>) {
  await connection()
  const { slug } = await params
  const product = await readProduct(slug)
  if (!product) notFound()
  const { reviews, total, average } = await getProductReviews(product.id)
  const source = validSource(product.source_url)
  const notes = [
    { label: '탑', values: product.top_notes },
    { label: '미들', values: product.middle_notes },
    { label: '베이스', values: product.base_notes },
  ]

  return (
    <div className="container page-section">
      <Link href="/perfumes" className="text-link">
        ← 향수 컬렉션
      </Link>
      <div className="product-detail">
        <div className="detail-image">
          <ProductPhoto
            family={product.family_slug}
            src={product.image_url}
            alt={
              product.image_url
                ? product.name
                : `${product.family_name} 계열 연출 이미지`
            }
            eager
          />
        </div>
        <div className="detail-copy">
          <p className="eyebrow">
            {product.brand} · {product.family_name}
          </p>
          <h1 className="page-title">{product.name}</h1>
          <p className="detail-price">
            {formatPrice(product.price_krw)} <span>{product.volume_ml} mL</span>
          </p>
          {product.description && (
            <p className="detail-description">{product.description}</p>
          )}
          <h2 className="section-small-title">향 노트</h2>
          <dl className="notes">
            {notes.map(({ label, values }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{values.length ? values.join(', ') : '—'}</dd>
              </div>
            ))}
          </dl>
          <dl className="detail-facts">
            {product.seasons.length > 0 && (
              <div>
                <dt>추천 계절</dt>
                <dd>{product.seasons.join(', ')}</dd>
              </div>
            )}
            {product.longevity && (
              <div>
                <dt>예상 지속력</dt>
                <dd>{product.longevity}</dd>
              </div>
            )}
          </dl>
          <p className="text-sm text-[var(--muted)]" role="status">
            {product.stock ? `판매 중 · 재고 ${product.stock}개` : '품절'}
          </p>
          {product.stock ? (
            <form action={addToCart} className="detail-form">
              <input type="hidden" name="productId" value={product.id} />
              <input type="hidden" name="productSlug" value={product.slug} />
              <label className="field">
                <span>수량</span>
                <input
                  type="number"
                  name="quantity"
                  min={1}
                  max={Math.min(10, product.stock)}
                  defaultValue={1}
                  required
                />
              </label>
              <button type="submit" className="button">
                장바구니 담기
              </button>
            </form>
          ) : (
            <div className="detail-form">
              <button type="button" className="button" disabled>
                품절
              </button>
            </div>
          )}
          <WishlistControl productId={product.id} productSlug={product.slug} />
          {source && (
            <p>
              <a className="text-link" href={source} rel="noopener noreferrer">
                상품 출처
              </a>
            </p>
          )}
        </div>
      </div>
      <section className="product-reviews" aria-labelledby="product-reviews">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Scent reviews</p>
            <h2 id="product-reviews">향수 후기</h2>
            {average !== null && (
              <p className="product-review-score">
                <strong>{average.toFixed(1)} / 5</strong> · {total}개의 후기
              </p>
            )}
          </div>
          <Link
            className="button button-outline"
            href={`/reviews?product=${product.slug}#write-review`}
          >
            이 향수 후기 남기기 <span aria-hidden="true">↗</span>
          </Link>
        </div>
        {reviews.length > 0 ? (
          <ReviewList reviews={reviews} />
        ) : (
          <p className="product-review-score">
            이 향수의 첫 후기를 남겨보세요.
          </p>
        )}
        {total > reviews.length && (
          <Link
            className="text-link mt-5"
            href={`/reviews?product=${product.slug}`}
          >
            전체 후기 보기 <span aria-hidden="true">↗</span>
          </Link>
        )}
      </section>
      <RecentProducts slug={product.slug} name={product.name} />
    </div>
  )
}
