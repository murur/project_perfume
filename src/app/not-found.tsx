import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="container empty-state not-found">
      <p className="eyebrow">SILLAGE</p>
      <h1 className="page-title">페이지를 찾을 수 없습니다</h1>
      <p>주소를 다시 확인하거나 향수 컬렉션에서 원하는 상품을 찾아보세요.</p>
      <Link href="/perfumes" className="button">
        향수 컬렉션
      </Link>
    </main>
  )
}
