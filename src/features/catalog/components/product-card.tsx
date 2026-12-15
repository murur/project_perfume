import Link from 'next/link'
import { formatPrice, type Product } from '../types'
import { ProductPhoto } from './product-photo'

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="product-card">
      <Link href={`/perfumes/${product.slug}`} className="product-card-link">
        <div className="product-card-media">
          <ProductPhoto
            family={product.family_slug}
            src={product.image_url}
            alt={
              product.image_url
                ? product.name
                : `${product.family_name} 계열 연출 이미지`
            }
          />
          {product.stock === 0 && <span className="sold-out">품절</span>}
        </div>
        <div className="product-card-copy">
          <p className="product-meta">
            {product.family_name} <span aria-hidden="true">·</span>{' '}
            {product.volume_ml} mL
          </p>
          <h3>{product.name}</h3>
          <div className="product-card-bottom">
            <span className="product-card-price">
              {formatPrice(product.price_krw)}
            </span>
            <span aria-hidden="true">↗</span>
          </div>
        </div>
      </Link>
    </article>
  )
}
