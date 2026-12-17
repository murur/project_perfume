import type { Metadata } from 'next'
import Link from 'next/link'
import { getCurrentUser } from '@/features/auth/session'

export const metadata: Metadata = {
  title: '계정 찾기',
  robots: { index: false },
}

export default async function RecoverPage({
  searchParams,
}: PageProps<'/recover'>) {
  const isIdHelp = (await searchParams).mode === 'id'
  const user = await getCurrentUser()
  return (
    <section className="form-panel mx-auto w-full max-w-md">
      <h1 className="page-title mb-5">
        {isIdHelp ? '아이디 안내' : '비밀번호 안내'}
      </h1>
      <p className="mb-5">
        {isIdHelp
          ? '가입한 이메일 주소로도 로그인할 수 있습니다. 로그인한 뒤 마이페이지에서 아이디를 확인하세요.'
          : '현재 비밀번호를 알고 있다면 마이페이지에서 새 비밀번호로 바꿀 수 있습니다.'}
      </p>
      <Link
        href={user ? '/account' : '/login'}
        className="text-link mt-5 inline-block"
      >
        {user ? '마이페이지' : '로그인으로 돌아가기'}
      </Link>
    </section>
  )
}
