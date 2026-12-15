'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  { href: '/', label: '홈' },
  { href: '/about', label: '브랜드 소개' },
  { href: '/perfumes', label: '향수 컬렉션' },
  { href: '/categories', label: '카테고리' },
  { href: '/quiz', label: '취향 테스트' },
  { href: '/reviews', label: '후기 남기기' },
]

export function SiteNavigation() {
  const path = usePathname()
  return (
    <nav aria-label="주 메뉴" className="site-nav">
      {links.map(({ href, label }) => (
        <Link
          href={href}
          key={href}
          aria-current={
            path === href || (href !== '/' && path.startsWith(href + '/'))
              ? 'page'
              : undefined
          }
        >
          {label}
        </Link>
      ))}
    </nav>
  )
}
