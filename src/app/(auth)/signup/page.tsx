import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/features/auth/auth-form'
import { getCurrentUser } from '@/features/auth/session'

export const metadata: Metadata = { title: '회원가입' }

export default async function SignupPage() {
  if (await getCurrentUser()) redirect('/account')

  return (
    <section
      className="form-panel mx-auto w-full max-w-md"
      aria-labelledby="auth-title"
    >
      <h1 className="page-title mb-8" id="auth-title">
        회원가입
      </h1>
      <AuthForm mode="signup" />
      <p className="mt-7 text-center text-sm text-[#62544c]">
        이미 계정이 있나요?{' '}
        <Link
          className="font-semibold text-[#513924] underline underline-offset-4"
          href="/login"
        >
          로그인
        </Link>
      </p>
    </section>
  )
}
