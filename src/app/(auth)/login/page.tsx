import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/features/auth/auth-form'
import { getCurrentUser } from '@/features/auth/session'
import { authDestination } from '@/features/auth/validation'

export const metadata: Metadata = { title: '로그인' }

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  const destination = authDestination((await searchParams).next)
  if (await getCurrentUser()) redirect(destination)

  return (
    <section
      className="form-panel mx-auto w-full max-w-md"
      aria-labelledby="auth-title"
    >
      <h1 className="page-title mb-8" id="auth-title">
        로그인
      </h1>
      <AuthForm mode="login" destination={destination} />
      <p className="mt-7 text-center text-sm text-[#62544c]">
        처음 방문하셨나요?{' '}
        <Link
          className="font-semibold text-[#513924] underline underline-offset-4"
          href={
            destination === '/account'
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
