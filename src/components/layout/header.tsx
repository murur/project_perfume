import Link from 'next/link'
import { signOut } from '@/features/auth/actions'
import { getCurrentUser } from '@/features/auth/session'
import { countCartItems } from '@/features/cart/queries'
import { SiteNavigation } from './site-navigation'
import { ThemeToggle } from './theme-toggle'

export async function Header() {
  const user = await getCurrentUser()
  const quantity = user ? await countCartItems(user.id) : 0

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="wordmark" aria-label="SILLAGE 홈">
          SILLAGE
        </Link>
        <SiteNavigation />
        <nav aria-label="내 쇼핑 메뉴" className="account-nav flex-wrap">
          {user?.role === 'admin' && (
            <Link href="/admin" className="whitespace-nowrap">
              관리자
            </Link>
          )}
          <Link
            href="/cart"
            className="inline-flex items-center gap-1 whitespace-nowrap"
            aria-label={user ? `장바구니 상품 ${quantity}개` : undefined}
          >
            장바구니
            {quantity > 0 && (
              <span
                aria-hidden="true"
                className="min-w-5 rounded-full bg-[var(--accent)] px-1 text-center text-[0.68rem] text-[var(--on-accent)]"
              >
                {quantity}
              </span>
            )}
          </Link>
          <Link
            href={user ? '/account' : '/login'}
            className="whitespace-nowrap"
          >
            {user ? '마이페이지' : '로그인'}
          </Link>
          {user && (
            <form action={signOut}>
              <button
                type="submit"
                className="whitespace-nowrap hover:underline hover:underline-offset-[5px]"
              >
                로그아웃
              </button>
            </form>
          )}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  )
}
