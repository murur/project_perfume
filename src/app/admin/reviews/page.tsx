import Link from 'next/link'
import { moderateReview } from '@/features/admin/moderation'
import { ModerationForm } from '@/features/admin/moderation-form'
import {
  getModerationReviews,
  moderationPage,
  moderationPageSize,
} from '@/features/admin/moderation-queries'
import styles from '@/features/admin/admin.module.css'

export default async function AdminReviewsPage({
  searchParams,
}: PageProps<'/admin/reviews'>) {
  const page = moderationPage((await searchParams).page)
  const rows = await getModerationReviews(page)
  return (
    <>
      <div className={styles.header}>
        <h1 className="page-title">후기 관리</h1>
      </div>
      <p className="mb-5">
        숨긴 후기는 공개 목록과 상품의 후기 수·평균 별점에 포함되지 않습니다.
      </p>
      <div className={styles.list}>
        {!rows.length && <p className="notice">표시할 후기가 없습니다.</p>}
        {rows.slice(0, moderationPageSize).map((row) => (
          <article key={row.id} className={styles.panel}>
            <div>
              <h2 className={styles.sectionTitle}>{row.product}</h2>
              <p className={styles.meta}>
                {row.username} · {row.rating}점 · {row.hidden ? '숨김' : '공개'}
              </p>
              <p className="mt-3 whitespace-pre-wrap wrap-anywhere">
                {row.body}
              </p>
            </div>
            <div className={styles.actions}>
              <ModerationForm
                action={moderateReview}
                label={row.hidden ? '다시 공개' : '숨기기'}
              >
                <input type="hidden" name="id" value={row.id} />
                <input
                  type="hidden"
                  name="operation"
                  value={row.hidden ? 'show' : 'hide'}
                />
              </ModerationForm>
              <ModerationForm
                action={moderateReview}
                label="후기 삭제"
                confirmText="이 후기를 삭제할까요? 삭제하면 복구할 수 없습니다."
              >
                <input type="hidden" name="id" value={row.id} />
                <input type="hidden" name="operation" value="delete" />
              </ModerationForm>
            </div>
          </article>
        ))}
      </div>
      <nav className="mt-5 flex gap-4" aria-label="후기 페이지">
        {page > 1 && (
          <Link href={`?page=${page - 1}`} className="text-link">
            이전
          </Link>
        )}
        {rows.length > moderationPageSize && (
          <Link href={`?page=${page + 1}`} className="text-link">
            다음
          </Link>
        )}
      </nav>
    </>
  )
}
