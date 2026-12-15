import Link from 'next/link'
import { getCurrentUser } from '@/features/auth/session'

export async function Header() {
  const user = await getCurrentUser()

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="wordmark" aria-label="SILLAGE 홈">
          SILLAGE
        </Link>
        <nav aria-label="주 메뉴" className="site-nav">
          <Link href="/perfumes">향수 컬렉션</Link>
          <Link href="/quiz">취향 테스트</Link>
        </nav>
        <nav aria-label="내 쇼핑 메뉴" className="account-nav">
          {user?.role === 'admin' && <Link href="/admin">관리자</Link>}
          <Link href="/cart">장바구니</Link>
          <Link href={user ? '/account' : '/login'}>
            {user ? '마이페이지' : '로그인'}
          </Link>
        </nav>
      </div>
    </header>
  )
}
