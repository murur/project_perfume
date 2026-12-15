import Link from 'next/link'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <Link href="/" className="wordmark" aria-label="SILLAGE 홈">
            SILLAGE
          </Link>
          <p>향을 발견하고 나만의 취향을 찾아가는 향수 편집숍.</p>
        </div>
        <nav aria-label="하단 메뉴">
          <Link href="/about">브랜드 소개</Link>
          <Link href="/categories">카테고리</Link>
          <Link href="/reviews">향수 후기</Link>
          <Link href="/account/orders">주문 내역</Link>
        </nav>
        <p className="footer-note">KANT 프로젝트 · 모의 주문으로 운영됩니다.</p>
      </div>
    </footer>
  )
}
