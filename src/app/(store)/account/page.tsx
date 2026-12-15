import type { Metadata } from 'next'
import Link from 'next/link'
import { signOut } from '@/features/auth/actions'
import { requireUser } from '@/features/auth/session'

export const metadata: Metadata = { title: '마이페이지' }

export default async function AccountPage() {
  const user = await requireUser()

  return (
    <section
      className="container py-14 sm:py-22"
      aria-labelledby="account-title"
    >
      <h1 className="page-title mb-8" id="account-title">
        마이페이지
      </h1>
      <div className="grid max-w-4xl gap-5 sm:grid-cols-2">
        <section className="form-panel" aria-labelledby="account-details-title">
          <h2 className="mb-5 text-lg font-semibold" id="account-details-title">
            내 정보
          </h2>
          <dl className="grid gap-4 text-sm">
            <div className="grid grid-cols-[4rem_1fr] gap-4">
              <dt className="text-[var(--muted)]">이름</dt>
              <dd className="wrap-anywhere">{user.name}</dd>
            </div>
            <div className="grid grid-cols-[4rem_1fr] gap-4">
              <dt className="text-[var(--muted)]">이메일</dt>
              <dd className="wrap-anywhere">{user.email}</dd>
            </div>
          </dl>
        </section>
        <div className="form-panel flex flex-col items-stretch gap-3">
          <Link href="/account/orders" className="button">
            주문 내역 보기
          </Link>
          {user.role === 'admin' && (
            <Link href="/admin" className="button button-outline">
              관리자 페이지
            </Link>
          )}
          <form action={signOut}>
            <button type="submit" className="button button-outline w-full">
              로그아웃
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}
