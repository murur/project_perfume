import Image from 'next/image'
import Link from 'next/link'
import { ProductCard } from '@/features/catalog/components/product-card'
import { listProducts } from '@/features/catalog/queries'
import { families } from '@/features/catalog/types'

export default async function HomePage() {
  const featured = await listProducts({ limit: 3, inStock: true })

  return (
    <div className="home">
      <section className="container home-hero" aria-labelledby="home-title">
        <div className="hero-copy">
          <p className="eyebrow">니치 향수 편집숍</p>
          <h1 id="home-title">나에게 남는 향</h1>
          <p className="hero-description">
            첫 향에서 잔향까지. 다섯 가지 향 계열을 따라 평소에 좋아하는 향을
            발견하세요.
          </p>
          <div className="hero-actions">
            <Link href="/perfumes" className="button">
              향수 둘러보기 <span aria-hidden="true">↗</span>
            </Link>
            <Link href="/quiz" className="text-link">
              내 향 취향 찾기 <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
        <div className="hero-image">
          <Image
            src="/images/sillage-amber.webp"
            fill
            alt="따뜻한 빛이 비치는 SILLAGE 앰버 향수 보틀"
            sizes="(max-width: 760px) 100vw, 55vw"
            priority
          />
        </div>
      </section>
      {featured.length > 0 && (
        <section
          className="container featured-section"
          aria-labelledby="featured-title"
        >
          <div className="section-heading">
            <div>
              <p className="eyebrow">The collection</p>
              <h2 id="featured-title">먼저 만나볼 향</h2>
            </div>
            <Link href="/perfumes" className="text-link">
              컬렉션 전체 보기 <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="product-grid">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
      <section
        className="container family-section"
        aria-labelledby="families-title"
      >
        <div className="section-heading">
          <div>
            <p className="eyebrow">Scent families</p>
            <h2 id="families-title">향 계열로 둘러보기</h2>
          </div>
        </div>
        <div className="family-links">
          {families.map((family) => (
            <Link key={family.slug} href={`/perfumes?family=${family.slug}`}>
              <span>{family.name}</span>
              <small>{family.notes}</small>
              <span className="family-arrow" aria-hidden="true">
                ↗
              </span>
            </Link>
          ))}
        </div>
      </section>
      <section className="container quiz-callout">
        <div>
          <p className="eyebrow">Scent discovery</p>
          <h2>내 취향에 맞는 향수는?</h2>
          <p>다섯 가지 질문에 답하고 취향에 맞는 향수 세 가지를 만나보세요.</p>
        </div>
        <Link href="/quiz" className="button button-outline">
          취향 테스트 시작 <span aria-hidden="true">→</span>
        </Link>
      </section>
    </div>
  )
}
