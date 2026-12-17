import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  deleteProduct,
  updateStock,
  updateVisibility,
} from '@/features/admin/actions'
import { ModerationForm } from '@/features/admin/moderation-form'
import { ProductForm } from '@/features/admin/product-form'
import { intLimit } from '@/features/admin/product-form-data'
import { getAdminProduct, listAdminFamilies } from '@/features/admin/queries'
import { isUuid } from '@/features/orders/types'
import styles from '@/features/admin/admin.module.css'

const notices: Record<string, string> = {
  created: '상품을 비공개로 등록했습니다.',
  saved: '상품 정보를 저장했습니다.',
  'stock-saved': '재고를 갱신했습니다.',
  'stock-changed':
    '재고가 이미 변경되었습니다. 현재 수량을 확인하고 다시 입력해 주세요.',
  'invalid-stock': '재고는 0 이상의 정수로 입력해 주세요.',
  'visibility-saved': '공개 상태를 변경했습니다.',
  'visibility-changed':
    '공개 상태가 이미 변경되었습니다. 현재 상태를 확인해 주세요.',
}

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ notice?: string | string[] }>
}) {
  const [{ id }, { notice }] = await Promise.all([params, searchParams])
  if (!isUuid(id)) notFound()

  const [product, families] = await Promise.all([
    getAdminProduct(id),
    listAdminFamilies(),
  ])
  if (!product) notFound()

  const message =
    typeof notice === 'string' && Object.hasOwn(notices, notice)
      ? notices[notice]
      : null

  return (
    <>
      <div className={styles.header}>
        <div>
          <h1 className="page-title">상품 수정</h1>
          <p className={styles.meta}>{product.name}</p>
        </div>
        {product.is_active && (
          <Link className="button-outline" href={`/perfumes/${product.slug}`}>
            상품 보기
          </Link>
        )}
      </div>
      {message && (
        <p className={`notice ${styles.notice}`} role="status">
          {message}
        </p>
      )}
      <div className={styles.edit}>
        <ProductForm product={product} families={families} />
        <div className={styles.list}>
          <form className={styles.panel} action={updateStock.bind(null, id)}>
            <div>
              <h2 className={styles.sectionTitle}>재고</h2>
              <p className={styles.meta}>
                현재 재고 {product.stock.toLocaleString('ko-KR')}개
              </p>
            </div>
            <input type="hidden" name="expected" value={product.stock} />
            <label className={styles.label}>
              변경할 재고
              <input
                className="field"
                name="stock"
                type="number"
                min={0}
                max={intLimit}
                key={product.stock}
                defaultValue={product.stock}
                required
              />
            </label>
            <div>
              <button className="button-outline" type="submit">
                재고 저장
              </button>
            </div>
          </form>
          <form
            className={styles.panel}
            action={updateVisibility.bind(null, id)}
          >
            <div>
              <h2 className={styles.sectionTitle}>판매 공개</h2>
              <span className={styles.pill}>
                {product.is_active ? '공개' : '비공개'}
              </span>
            </div>
            <input
              type="hidden"
              name="visible"
              value={String(product.is_active)}
            />
            <div>
              <button className="button-outline" type="submit">
                {product.is_active ? '비공개로 전환' : '매장에 공개'}
              </button>
            </div>
          </form>
          <section className={styles.panel} aria-labelledby="delete-product">
            <div>
              <h2 className={styles.sectionTitle} id="delete-product">
                상품 삭제
              </h2>
              <p className={styles.meta}>
                상품이 매장에서 제거됩니다. 기존 주문 기록은 보존됩니다.
              </p>
            </div>
            <ModerationForm
              action={deleteProduct.bind(null, id)}
              label="상품 삭제"
              confirmText="상품을 매장에서 제거할까요? 기존 주문은 유지됩니다."
            />
          </section>
        </div>
      </div>
    </>
  )
}
