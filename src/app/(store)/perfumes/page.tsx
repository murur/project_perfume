import type { Metadata } from 'next'
import { ProductCard } from '@/features/catalog/components/product-card'
import { listProducts } from '@/features/catalog/queries'
import { families, sortOptions } from '@/features/catalog/types'
import { hasDatabase } from '@/lib/db'
import Link from 'next/link'

export const metadata: Metadata = { title: '향수 컬렉션' }

export default async function PerfumesPage({
  searchParams,
}: PageProps<'/perfumes'>) {
  const params = await searchParams
  const q = typeof params.q === 'string' ? params.q.trim().slice(0, 100) : ''
  const family =
    families.find((item) => item.slug === params.family)?.slug ?? ''
  const sort =
    sortOptions.find((option) => option.value === params.sort)?.value ??
    'latest'
  const products = await listProducts({ q, family, sort })

  return (
    <section className="container page-section catalog-page">
      <header className="page-heading catalog-heading">
        <div>
          <p className="eyebrow">The collection</p>
          <h1 className="page-title">향수 컬렉션</h1>
        </div>
        <div>
          <p>좋아하는 향 계열과 노트를 기준으로 컬렉션을 둘러보세요.</p>
          <Link className="text-link" href="/categories">
            카테고리 보기 <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </header>
      <form action="/perfumes" className="catalog-filters" role="search">
        <label className="field">
          <span>향수 검색</span>
          <input
            name="q"
            type="search"
            placeholder="향수 이름 또는 브랜드"
            maxLength={100}
            defaultValue={q}
          />
        </label>
        <label className="field">
          <span>향 계열</span>
          <select name="family" defaultValue={family}>
            <option value="">전체 계열</option>
            {families.map((item) => (
              <option value={item.slug} key={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>정렬</span>
          <select name="sort" defaultValue={sort}>
            {sortOptions.map((option) => (
              <option value={option.value} key={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="button">
          검색
        </button>
      </form>
      <div className="catalog-results">
        <p>{products.length}개의 향수</p>
        {(q || family || sort !== 'latest') && (
          <Link className="text-link" href="/perfumes">
            조건 초기화
          </Link>
        )}
      </div>
      {products.length ? (
        <div className="product-grid catalog-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h2>
            {hasDatabase()
              ? '조건에 맞는 향수가 없습니다'
              : '컬렉션을 준비하고 있습니다'}
          </h2>
          {hasDatabase() && (
            <Link href="/perfumes" className="button button-outline">
              전체 향수 보기
            </Link>
          )}
        </div>
      )}
    </section>
  )
}
