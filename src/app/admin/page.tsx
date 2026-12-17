import type { Metadata } from 'next'
import Link from 'next/link'
import {
  CategoryChart,
  DayChart,
  StockChart,
  TopProductsChart,
} from '@/features/admin/dashboard-charts'
import { getDashboard } from '@/features/admin/dashboard-queries'
import dashboard from '@/features/admin/dashboard.module.css'
import {
  formatKrw,
  formatOrderDate,
  orderStatusLabels,
} from '@/features/orders/presentation'
import styles from '@/features/admin/admin.module.css'

export const metadata: Metadata = { title: '관리자 대시보드' }

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string | string[] }>
}) {
  const { days } = await searchParams
  const period = days === '30' ? 30 : 7
  const { metrics, daily, categories, topProducts, recent, stock } =
    await getDashboard(period)
  const indicators = [
    {
      label: '전체 회원',
      value: `${metrics.members.toLocaleString('ko-KR')}명`,
    },
    {
      label: '전체 상품',
      value: `${metrics.products.toLocaleString('ko-KR')}개`,
    },
    {
      label: '오늘 주문',
      value: `${metrics.todayOrders.toLocaleString('ko-KR')}건`,
    },
    { label: '누적 매출', value: formatKrw(metrics.sales) },
  ]

  return (
    <>
      <header className={dashboard.header}>
        <div>
          <h1 className="page-title">관리자 대시보드</h1>
          <p className={dashboard.secondary}>
            한국 시간 기준 · 취소 주문은 매출에서 제외합니다.
          </p>
        </div>
        <nav className={dashboard.period} aria-label="통계 기간">
          {[7, 30].map((days) => (
            <Link
              key={days}
              href={`?days=${days}`}
              className={days === period ? 'button' : 'button-outline'}
              aria-current={days === period ? 'page' : undefined}
            >
              최근 {days}일
            </Link>
          ))}
        </nav>
      </header>

      <dl className={dashboard.stats}>
        {indicators.map(({ label, value }) => (
          <div className={dashboard.stat} key={label}>
            <dt className={dashboard.label}>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <div className={dashboard.charts}>
        <DayChart daily={daily} kind="orders" title="일별 주문 건수" />
        <DayChart daily={daily} kind="revenue" title="일별 매출" />
      </div>
      <div className={dashboard.lower}>
        <section className={dashboard.panel}>
          <h2>최근 주문 5건</h2>
          {recent.length === 0 ? (
            <p className={dashboard.secondary}>접수된 주문이 없습니다.</p>
          ) : (
            <div className={dashboard.scroll}>
              <table className={dashboard.table}>
                <thead>
                  <tr>
                    <th scope="col">회원 · 주문 시각</th>
                    <th scope="col">상태</th>
                    <th scope="col">금액</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <Link href={`/admin/orders/${order.id}`}>
                          {order.customer}
                        </Link>
                        <br />
                        <time
                          className={dashboard.secondary}
                          dateTime={order.createdAt.toISOString()}
                        >
                          {formatOrderDate(order.createdAt)}
                        </time>
                      </td>
                      <td>{orderStatusLabels[order.status]}</td>
                      <td>{formatKrw(order.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <TopProductsChart products={topProducts} />
      </div>
      <div className={dashboard.lower}>
        <CategoryChart categories={categories} />
        <StockChart stock={stock} />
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
        {[
          {
            slug: 'categories',
            title: '카테고리',
            description: '향 계열의 표시 이름을 수정합니다.',
          },
          {
            slug: 'reviews',
            title: '후기',
            description: '공개, 숨김 또는 삭제를 관리합니다.',
          },
          {
            slug: 'members',
            title: '회원',
            description: '아이디, 재설정, 정지 및 삭제를 관리합니다.',
          },
        ].map(({ slug, title, description }) => (
          <section className={styles.panel} key={slug}>
            <div>
              <h2 className={styles.sectionTitle}>{title}</h2>
              <p className={styles.meta}>{description}</p>
            </div>
            <div>
              <Link className="button-outline" href={`/admin/${slug}`}>
                {title} 관리
              </Link>
            </div>
          </section>
        ))}
      </div>
    </>
  )
}
