import type { Metadata } from 'next'
import Link from 'next/link'
import { requireUser } from '@/features/auth/session'
import { ProductCard } from '@/features/catalog/components/product-card'
import { listWishlist } from '@/features/wishlist/queries'
import { WishlistForm } from '@/features/wishlist/wishlist-control'

export const metadata: Metadata = { title: '위시리스트' }

export default async function WishlistPage() {
  const user = await requireUser('/account/wishlist')
  const products = await listWishlist(user.id)

  return (
    <section
      className="container page-section"
      aria-labelledby="wishlist-title"
    >
      <div className="page-heading">
        <Link href="/account" className="text-link mb-4">
          마이페이지
        </Link>
        <h1 className="page-title" id="wishlist-title">
          위시리스트
        </h1>
      </div>
      {products.length ? (
        <ul className="product-grid">
          {products.map((product) => (
            <li key={product.id} className="grid content-start gap-3">
              <ProductCard product={product} />
              <WishlistForm
                productId={product.id}
                productSlug={product.slug}
                saved
                inList
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty-state">
          <h2>저장한 향수가 없습니다.</h2>
          <Link className="button" href="/perfumes">
            향수 둘러보기
          </Link>
        </div>
      )}
    </section>
  )
}
