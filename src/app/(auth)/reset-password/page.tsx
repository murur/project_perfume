import type { Metadata } from 'next'
import Link from 'next/link'
import { ResetPasswordForm } from '@/features/auth/recovery-form'
import { recoveryTokenPattern } from '@/features/auth/recovery'

export const metadata: Metadata = {
  title: '새 비밀번호 설정',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

export default async function ResetPasswordPage({
  searchParams,
}: PageProps<'/reset-password'>) {
  const { token } = await searchParams
  return (
    <section className="form-panel mx-auto w-full max-w-md">
      <h1 className="page-title mb-5">새 비밀번호 설정</h1>
      {typeof token === 'string' && recoveryTokenPattern.test(token) ? (
        <ResetPasswordForm token={token} />
      ) : (
        <Link href="/recover" className="text-link">
          비밀번호 안내 보기
        </Link>
      )}
    </section>
  )
}
