import { ProductForm } from '@/features/admin/product-form'
import { listAdminFamilies } from '@/features/admin/queries'
import styles from '@/features/admin/admin.module.css'

export default async function NewProductPage() {
  const families = await listAdminFamilies()

  return (
    <>
      <div className={styles.header}>
        <div>
          <h1 className="page-title">상품 등록</h1>
          <p className={styles.meta}>
            등록한 상품은 수정 화면에서 공개할 수 있습니다.
          </p>
        </div>
      </div>
      <ProductForm families={families} />
    </>
  )
}
