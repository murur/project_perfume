import Image from 'next/image'
import Link from 'next/link'
import { ProductCard } from '@/features/catalog/components/product-card'
import { listCatalogFamilies, listProducts } from '@/features/catalog/queries'

export default async function HomePage() {
  const [families, newest, featured] = await Promise.all([
    listCatalogFamilies(),
    listProducts({ limit: 3 }),
    listProducts({ sort: 'popular', limit: 3, inStock: true }),
  ])

  return (
    <div className="home">
      <section className="container home-hero" aria-labelledby="home-title">
        <div className="hero-copy">
          <p className="eyebrow">니치 향수 편집숍</p>
          <h1 id="home-title">
            기억에 남는
            <br /> 향을 찾다
          </h1>
          <p className="hero-description">
            첫 향은 짧고, 잔향은 오래 남습니다. 다섯 가지 향 계열에서 나에게
            어울리는 향을 골라보세요.
          </p>
          <div className="hero-actions">
            <Link href="/perfumes" className="button">
              향수 컬렉션 <span aria-hidden="true">↗</span>
            </Link>
            <Link href="/about" className="text-link">
              브랜드 소개 <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
        <div className="hero-image">
          <Image
            src="/images/sillage-amber.webp"
            fill
            alt="어두운 배경에서 빛을 받는 SILLAGE 앰버 향수"
            sizes="(max-width: 760px) 100vw, 60vw"
            preload
          />
        </div>
      </section>
      <section
        className="container family-section"
        aria-labelledby="families-title"
      >
        <div className="section-heading">
          <div>
            <p className="eyebrow">Scent families</p>
            <h2 id="families-title">향 계열로 둘러보기</h2>
          </div>
          <Link href="/categories" className="text-link">
            카테고리 자세히 보기 <span aria-hidden="true">↗</span>
          </Link>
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
      {featured.length > 0 && (
        <section
          className="container featured-section"
          aria-labelledby="featured-title"
        >
          <div className="section-heading">
            <div>
              <p className="eyebrow">The collection</p>
              <h2 id="featured-title">추천 향수</h2>
            </div>
            <Link href="/perfumes" className="text-link">
              컬렉션 전체 보기 <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <div className="product-grid">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
      {newest.length > 0 && (
        <section
          className="container featured-section"
          aria-labelledby="new-products"
        >
          <div className="section-heading">
            <h2 id="new-products">신상품</h2>
            <Link href="/perfumes" className="text-link">
              최신 상품 보기 <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <div className="product-grid">
            {newest.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
      <div className="container home-discovery">
        <section>
          <p className="eyebrow">Scent discovery</p>
          <h2>나의 향 취향</h2>
          <p>질문 다섯 개에 답하고, 내 취향에 맞는 향수를 찾아보세요.</p>
          <Link href="/quiz" className="button button-outline">
            취향 테스트 시작 <span aria-hidden="true">↗</span>
          </Link>
        </section>
        <section>
          <p className="eyebrow">Scent reviews</p>
          <h2>향을 써본 이야기</h2>
          <p>다른 사람의 후기를 읽거나 직접 맡아본 향을 기록하세요.</p>
          <Link href="/reviews" className="button button-outline">
            향수 후기 보기 <span aria-hidden="true">↗</span>
          </Link>
        </section>
      </div>
    </div>
  )
}
