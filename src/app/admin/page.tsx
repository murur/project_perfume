import Link from 'next/link'
import styles from '@/features/admin/admin.module.css'

export default function AdminPage() {
  return (
    <>
      <div className={styles.header}>
        <h1 className="page-title">관리자</h1>
      </div>
      <div className={styles.dashboard}>
        <section className={styles.panel}>
          <div>
            <h2 className={styles.sectionTitle}>상품과 재고</h2>
            <p className={styles.meta}>
              향수 정보를 편집하고 재고와 판매 상태를 관리합니다.
            </p>
          </div>
          <div>
            <Link className="button-outline" href="/admin/products">
              상품 관리
            </Link>
          </div>
        </section>
        <section className={styles.panel}>
          <div>
            <h2 className={styles.sectionTitle}>주문</h2>
            <p className={styles.meta}>
              모의 주문을 확인하고 배송 상태를 갱신합니다.
            </p>
          </div>
          <div>
            <Link className="button-outline" href="/admin/orders">
              주문 관리
            </Link>
          </div>
        </section>
      </div>
    </>
  )
}
