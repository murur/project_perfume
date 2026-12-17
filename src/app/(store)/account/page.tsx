import type { Metadata } from 'next'
import Link from 'next/link'
import { signOut } from '@/features/auth/actions'
import {
  PasswordForm,
  ProfileForm,
  WithdrawDialog,
} from '@/features/auth/profile-forms'
import { requireUser } from '@/features/auth/session'

export const metadata: Metadata = { title: '마이페이지' }

export default async function AccountPage() {
  const user = await requireUser('/account')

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
          <dl className="mb-5 grid gap-3 text-sm">
            <div className="grid grid-cols-[4rem_1fr] gap-4">
              <dt className="text-[var(--muted)]">아이디</dt>
              <dd className="wrap-anywhere">{user.username}</dd>
            </div>
            <div className="grid grid-cols-[4rem_1fr] gap-4">
              <dt className="text-[var(--muted)]">이메일</dt>
              <dd className="wrap-anywhere">{user.email}</dd>
            </div>
          </dl>
          <ProfileForm
            user={{ name: user.name, phone: user.phone, address: user.address }}
          />
        </section>
        <section className="form-panel" aria-labelledby="password-title">
          <h2 className="mb-5 text-lg font-semibold" id="password-title">
            비밀번호 변경
          </h2>
          <PasswordForm />
        </section>
        <div className="form-panel flex flex-wrap items-center gap-3 sm:col-span-2">
          <Link href="/account/orders" className="button">
            주문 내역
          </Link>
          <Link href="/account/wishlist" className="button-outline">
            위시리스트
          </Link>
          <Link href="/account/reviews" className="button-outline">
            내 후기
          </Link>
          {user.role === 'admin' && (
            <Link href="/admin" className="button-outline">
              관리자 페이지
            </Link>
          )}
          <form action={signOut}>
            <button type="submit" className="button-outline">
              로그아웃
            </button>
          </form>
          <WithdrawDialog />
        </div>
      </div>
    </section>
  )
}
