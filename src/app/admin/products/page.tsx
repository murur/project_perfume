import Link from 'next/link'
import { formatPrice } from '@/features/catalog/types'
import { listAdminProducts } from '@/features/admin/queries'
import styles from '@/features/admin/admin.module.css'

export default async function AdminProductsPage() {
  const products = await listAdminProducts()

  return (
    <>
      <div className={styles.header}>
        <h1 className="page-title">상품 관리</h1>
        <Link className="button" href="/admin/products/new">
          상품 등록
        </Link>
      </div>
      {products.length === 0 ? (
        <p className="notice">등록된 상품이 없습니다.</p>
      ) : (
        <ul className={styles.list}>
          {products.map((product) => (
            <li className={styles.product} key={product.id}>
              <div>
                <p className={styles.meta}>
                  {product.brand} · {product.family_name}
                </p>
                <h2 className={styles.sectionTitle}>{product.name}</h2>
                <p className={styles.productMeta}>
                  <span className={styles.pill}>
                    {product.is_active ? '공개' : '비공개'}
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
    </>
  )
}
