import Link from 'next/link'
import type { Metadata } from 'next'
import { formatPrice } from '@/features/catalog/types'
import { listAdminProducts } from '@/features/admin/queries'
import {
  moderationPage,
  moderationPageSize,
} from '@/features/admin/moderation-queries'
import styles from '@/features/admin/admin.module.css'

export const metadata: Metadata = { title: '관리자 상품 관리' }

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string | string[]
    page?: string | string[]
    notice?: string | string[]
  }>
}) {
  const { q: raw, page: rawPage, notice } = await searchParams
  const q = typeof raw === 'string' ? raw.trim().slice(0, 100) : ''
  const page = moderationPage(rawPage)
  const products = await listAdminProducts(q, page)
  const href = (target: number) =>
    `?${new URLSearchParams({ q, page: String(target) })}`

  return (
    <>
      <div className={styles.header}>
        <h1 className="page-title">상품 관리</h1>
        <Link className="button" href="/admin/products/new">
          상품 등록
        </Link>
      </div>
      {notice === 'deleted' && (
        <p className={`notice ${styles.notice}`} role="status">
          상품을 삭제했습니다.
        </p>
      )}
      <form
        action="/admin/products"
        className={`${styles.filters} ${styles.actions}`}
      >
        <label className={styles.label}>
          상품 검색
          <input
            name="q"
            defaultValue={q}
            maxLength={100}
            placeholder="상품명, 브랜드, 향 계열"
          />
        </label>
        <button className="button-outline" type="submit">
          검색
        </button>
      </form>
      {products.length === 0 ? (
        <p className="notice">
          {q ? '검색 조건에 맞는 상품이 없습니다.' : '표시할 상품이 없습니다.'}
        </p>
      ) : (
        <ul className={styles.list}>
          {products.slice(0, moderationPageSize).map((product) => (
            <li className={styles.product} key={product.id}>
              <div>
                <p className={styles.meta}>
                  {product.brand} · {product.family_name}
                </p>
                <h2 className={styles.sectionTitle}>{product.name}</h2>
                <p className={styles.productMeta}>
                  <span className={styles.pill}>
                    {!product.is_active
                      ? '숨김'
                      : product.stock === 0
                        ? '품절'
                        : '판매 중'}
                  </span>
                  <span>{formatPrice(product.price_krw)}</span>
                  <span>재고 {product.stock.toLocaleString('ko-KR')}개</span>
                </p>
              </div>
              <Link
                className="button-outline"
                href={`/admin/products/${product.id}/edit`}
                aria-label={`${product.name} 수정`}
              >
                수정
              </Link>
            </li>
          ))}
        </ul>
      )}
      <nav className={styles.pagination} aria-label="상품 페이지">
        {page > 1 && (
          <Link href={href(page - 1)} className="text-link">
            이전
          </Link>
        )}
        {products.length > moderationPageSize && (
          <Link href={href(page + 1)} className="text-link">
            다음
          </Link>
        )}
      </nav>
    </>
  )
}
