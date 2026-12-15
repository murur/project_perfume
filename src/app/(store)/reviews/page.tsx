import type { Metadata } from 'next'
import Link from 'next/link'
import { getCurrentUser } from '@/features/auth/session'
import {
  getOwnReview,
  listReviewProducts,
  listReviews,
} from '@/features/reviews/queries'
import { ReviewForm } from '@/features/reviews/review-form'
import { ReviewList } from '@/features/reviews/review-list'
import styles from '@/features/reviews/reviews.module.css'

export const metadata: Metadata = { title: '향수 후기' }

function reviewsHref(product: string | undefined, page: number) {
  const query = new URLSearchParams()
  if (product) query.set('product', product)
  if (page > 1) query.set('page', String(page))
  return `/reviews${query.size ? `?${query}` : ''}#review-list`
}

export default async function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{
    product?: string | string[]
    page?: string | string[]
    saved?: string
  }>
}) {
  const params = await searchParams
  const slug =
    typeof params.product === 'string' && params.product
      ? params.product
      : undefined
  const page =
    typeof params.page === 'string' && /^[1-9]\d{0,3}$/.test(params.page)
      ? Number(params.page)
      : 1
  const [user, products, result] = await Promise.all([
    getCurrentUser(),
    listReviewProducts(),
    listReviews(slug, page),
  ])
  const product = products.find((item) => item.slug === slug)
  const ownReview =
    user && product ? await getOwnReview(user.id, product.slug) : null
  const returnTo = product
    ? `/reviews?${new URLSearchParams({ product: product.slug })}`
    : '/reviews'

  return (
    <div className="container page-section">
      <div className="page-heading">
        <h1 className="page-title">향수 후기</h1>
      </div>

      <form action="/reviews" className={styles.filter}>
        <label className="field">
          <span>향수 선택</span>
          <select
            name="product"
            defaultValue={product?.slug ?? ''}
            disabled={!products.length}
          >
            <option value="">모든 향수</option>
            {products.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.brand} · {item.name}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="button-outline"
          disabled={!products.length}
        >
          보기
        </button>
      </form>

      <div className={styles.columns}>
        <section
          className={styles.compose}
          id="write-review"
          aria-labelledby="review-form-title"
        >
          <h2 id="review-form-title">
            {ownReview ? '내 후기 수정' : '후기 작성'}
          </h2>
          {product && <p className={styles.composeName}>{product.name}</p>}
          {!user ? (
            <>
              <p className={styles.composeMessage}>
                로그인하면 향수 후기를 남길 수 있어요.
              </p>
              <Link
                className="button-outline"
                href={{ pathname: '/login', query: { next: returnTo } }}
              >
                로그인
              </Link>
            </>
          ) : product ? (
            <ReviewForm
              key={product.slug}
              productSlug={product.slug}
              ownReview={ownReview}
            />
          ) : (
            <p className={styles.composeMessage}>
              {products.length
                ? '위에서 후기를 남길 향수를 선택해 주세요.'
                : '후기를 남길 수 있는 향수가 없습니다.'}
            </p>
          )}
        </section>

        <section
          className={styles.feed}
          id="review-list"
          aria-labelledby="review-list-title"
        >
          <h2 className={styles.listTitle} id="review-list-title">
            최근 후기
          </h2>
          {params.saved === '1' && ownReview && (
            <p className="notice" role="status">
              후기를 저장했습니다.
            </p>
          )}
          {slug && !product ? (
            <p className="notice">선택한 향수를 찾을 수 없습니다.</p>
          ) : (
            <ReviewList reviews={result.reviews} showProduct={!product} />
          )}
          {(page > 1 || result.hasNext) && (
            <nav className={styles.pagination} aria-label="후기 페이지">
              {page > 1 && (
                <Link className="text-link" href={reviewsHref(slug, page - 1)}>
                  이전 후기
                </Link>
              )}
              {result.hasNext && page < 9999 && (
                <Link className="text-link" href={reviewsHref(slug, page + 1)}>
                  다음 후기
                </Link>
              )}
            </nav>
          )}
        </section>
      </div>
    </div>
  )
}
