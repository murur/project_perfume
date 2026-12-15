import Link from 'next/link'
import styles from './reviews.module.css'
import type { Review } from './types'

const dateFormat = new Intl.DateTimeFormat('ko-KR', {
  dateStyle: 'medium',
  timeZone: 'Asia/Seoul',
})

export function ReviewList({
  reviews,
  showProduct = false,
}: {
  reviews: Review[]
  showProduct?: boolean
}) {
  if (!reviews.length)
    return <p className={styles.empty}>아직 등록된 후기가 없습니다.</p>

  return (
    <ul className={styles.list}>
      {reviews.map((review) => (
        <li className={styles.review} key={review.id}>
          {showProduct && (
            <Link
              href={`/perfumes/${review.productSlug}`}
              className={styles.productLink}
            >
              <span>{review.productBrand}</span>
              <span>{review.productName}</span>
            </Link>
          )}
          <div className={styles.reviewMeta}>
            <span
              className={styles.stars}
              role="img"
              aria-label={`5점 만점에 ${review.rating}점`}
            >
              <span aria-hidden>{'★'.repeat(review.rating)}</span>
              <span aria-hidden className={styles.unfilled}>
                {'☆'.repeat(5 - review.rating)}
              </span>
            </span>
            <span className={styles.byline}>
              {review.authorLabel}
              <time dateTime={review.createdAt.toISOString()}>
                {dateFormat.format(review.createdAt)}
              </time>
            </span>
          </div>
          <p className={styles.reviewBody}>{review.body}</p>
        </li>
      ))}
    </ul>
  )
}
