import type { Metadata } from 'next'
import Link from 'next/link'
import { requireUser } from '@/features/auth/session'
import { listOwnReviews } from '@/features/reviews/queries'

export const metadata: Metadata = { title: '내 후기' }

export default async function AccountReviewsPage() {
  const user = await requireUser('/account/reviews')
  const reviews = await listOwnReviews(user.id)

  return (
    <section
      className="container page-section max-w-3xl"
      aria-labelledby="own-reviews-title"
    >
      <div className="page-heading">
        <Link href="/account" className="text-link mb-4">
          마이페이지
        </Link>
        <h1 className="page-title" id="own-reviews-title">
          내 후기
        </h1>
      </div>
      {reviews.length ? (
        <ul className="grid gap-4">
          {reviews.map((review) => (
            <li key={review.id} className="form-panel grid gap-2">
              <h2 className="font-semibold">{review.productName}</h2>
              <p className="text-sm text-[var(--muted)]">
                별점 {review.rating}/5 · {review.published ? '공개' : '비공개'}
              </p>
              <p className="whitespace-pre-wrap break-words">{review.body}</p>
              {review.productAvailable && (
                <Link
                  href={`/reviews?product=${encodeURIComponent(review.productSlug)}#write-review`}
                  className="text-link"
                >
                  후기 수정
                </Link>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty-state">
          <p>아직 작성한 후기가 없어요.</p>
          <Link href="/reviews" className="button-outline">
            후기 남기기
          </Link>
        </div>
      )}
    </section>
  )
}
