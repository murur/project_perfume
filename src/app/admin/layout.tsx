import Link from 'next/link'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { ThemeToggle } from '@/components/layout/theme-toggle'
import { requireAdmin } from '@/features/auth/session'
import styles from '@/features/admin/admin.module.css'

export const metadata: Metadata = {
  title: '관리자',
  robots: { index: false, follow: false },
}

export default async function AdminLayout({
  children,
}: {
  children: ReactNode
}) {
  await requireAdmin()

  return (
    <div className={`container ${styles.shell}`}>
      <nav className={styles.nav} aria-label="관리자 메뉴">
        <Link href="/admin">관리자 홈</Link>
        <Link href="/admin/products">상품</Link>
        <Link href="/admin/orders">주문</Link>
        <Link href="/admin/categories">카테고리</Link>
        <Link href="/admin/reviews">후기</Link>
        <Link href="/admin/members">회원</Link>
        <Link href="/" className={styles.storeLink}>
          매장으로
        </Link>
        <ThemeToggle />
      </nav>
      <main>{children}</main>
    </div>
  )
}
