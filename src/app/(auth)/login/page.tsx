import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/features/auth/auth-form'
import { getCurrentUser } from '@/features/auth/session'

export const metadata: Metadata = { title: '로그인' }

export default async function LoginPage() {
  if (await getCurrentUser()) redirect('/account')

  return (
    <section
      className="form-panel mx-auto w-full max-w-md"
      aria-labelledby="auth-title"
    >
      <h1 className="page-title mb-8" id="auth-title">
        로그인
      </h1>
      <AuthForm mode="login" />
      <p className="mt-7 text-center text-sm text-[#62544c]">
        처음 방문하셨나요?{' '}
        <Link
          className="font-semibold text-[#513924] underline underline-offset-4"
          href="/signup"
        >
          회원가입
        </Link>
      </p>
    </section>
  )
}
