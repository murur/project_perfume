import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/features/auth/auth-form'
import { getCurrentUser } from '@/features/auth/session'
import { authDestination } from '@/features/auth/validation'

export const metadata: Metadata = { title: '로그인' }

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  const params = await searchParams
  const destination = authDestination(params.next, '')
  const user = await getCurrentUser()
  if (user)
    redirect(destination || (user.role === 'admin' ? '/admin' : '/account'))

  return (
    <section
      className="form-panel mx-auto w-full max-w-md"
      aria-labelledby="auth-title"
    >
      <h1 className="page-title mb-8" id="auth-title">
        로그인
      </h1>
      {params.reset === '1' && (
        <p className="notice mb-5" role="status">
          비밀번호를 바꿨습니다. 다시 로그인해 주세요.
        </p>
      )}
      {params.withdrawn === '1' && (
        <p className="notice mb-5" role="status">
          계정을 탈퇴했습니다.
        </p>
      )}
      <AuthForm mode="login" destination={destination} />
      <div className="mt-5 flex flex-wrap justify-center gap-4 text-sm">
        <Link className="text-link" href="/recover?mode=id">
          아이디 안내
        </Link>
        <Link className="text-link" href="/recover">
          비밀번호 안내
        </Link>
      </div>
      <p className="mt-7 text-center text-sm text-[var(--muted)]">
        처음 방문하셨나요?{' '}
        <Link
          className="font-semibold text-[var(--accent)] underline underline-offset-4"
          href={
            !destination
              ? '/signup'
              : { pathname: '/signup', query: { next: destination } }
          }
        >
          회원가입
        </Link>
      </p>
    </section>
  )
}
