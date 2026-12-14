import Link from 'next/link'

export function Header() {
  return (
    <header className="border-b border-[#d6c8b8]">
      <nav
        aria-label="주 메뉴"
        className="mx-auto flex h-18 max-w-7xl items-center px-5 md:h-22 md:px-12"
      >
        <Link
          href="/"
          aria-label="SILLAGE 홈"
          className="font-serif text-2xl tracking-[0.25em]"
        >
          SILLAGE
        </Link>
      </nav>
    </header>
  )
}
