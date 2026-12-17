import { formatKrw } from '@/features/orders/presentation'
import styles from './dashboard.module.css'

type Day = { day: string; orders: number; revenue: number }
type DayValue = 'orders' | 'revenue'

function formatDaily(kind: DayValue, value: number) {
  return kind === 'revenue'
    ? formatKrw(value)
    : `${value.toLocaleString('ko-KR')}건`
}

export function DayChart({
  daily,
  kind,
  title,
}: {
  daily: Day[]
  kind: DayValue
  title: string
}) {
  const maximum = Math.max(0, ...daily.map((row) => row[kind]))
  return (
    <section className={styles.panel}>
      <h2>{title}</h2>
      {maximum === 0 ? (
        <p className={styles.secondary}>
          선택한 기간에 표시할 데이터가 없습니다.
        </p>
      ) : (
        <figure className={styles.chart} aria-label={title}>
          <figcaption className={styles.secondary}>
            최대 {formatDaily(kind, maximum)}
          </figcaption>
          <div className={styles.plot} aria-hidden="true">
            {daily.map((row) => (
              <div
                className={styles.plotItem}
                key={row.day}
                title={`${row.day} · ${formatDaily(kind, row[kind])}`}
              >
                <span
                  className={styles.bar}
                  style={{ height: `${(row[kind] / maximum) * 100}%` }}
                />
              </div>
            ))}
          </div>
          <div className={styles.chartTicks} aria-hidden="true">
            {daily
              .filter(
                (_, index) =>
                  index === daily.length - 1 ||
                  index % (daily.length === 7 ? 2 : 7) === 0,
              )
              .map(({ day }) => (
                <span key={day}>{day.slice(5).replace('-', '/')}</span>
              ))}
          </div>
          <details className={styles.breakdown}>
            <summary>{title} 수치 보기</summary>
            <div className={styles.scroll}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th scope="col">날짜</th>
                    <th scope="col">{title}</th>
                  </tr>
                </thead>
                <tbody>
                  {daily.map((row) => (
                    <tr key={row.day}>
                      <td>{row.day}</td>
                      <td>{formatDaily(kind, row[kind])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </figure>
      )}
    </section>
  )
}

const chartColors = [
  '#805239',
  '#a76c4f',
  '#72694a',
  '#aa8759',
  '#785a61',
  '#9d8c81',
]

export function CategoryChart({
  categories,
}: {
  categories: { key: string; name: string; revenue: number }[]
}) {
  const total = categories.reduce((sum, row) => sum + row.revenue, 0)
  let boundary = 0
  const segments = []
  for (const [index, row] of categories.entries()) {
    const proportion = (row.revenue / total) * 100
    const from = boundary
    boundary += proportion
    segments.push({
      ...row,
      proportion,
      from,
      to: index === categories.length - 1 ? 100 : boundary,
      color: chartColors[index % chartColors.length],
    })
  }

  return (
    <section className={`${styles.panel} ${styles.categoryPanel}`}>
      <h2>향 계열별 판매 비중</h2>
      {total === 0 ? (
        <p className={styles.secondary}>
          선택한 기간에 판매된 향수가 없습니다.
        </p>
      ) : (
        <div className={styles.categoryLayout}>
          <div
            className={styles.donut}
            aria-hidden="true"
            style={{
              backgroundImage: `conic-gradient(${segments.map(({ color, from, to }) => `${color} ${from}% ${to}%`).join(', ')})`,
            }}
          />
          <ul className={styles.legend}>
            {segments.map(({ key, name, color, revenue, proportion }) => (
              <li key={key} title={`${name} 매출 ${formatKrw(revenue)}`}>
                <span
                  className={styles.swatch}
                  style={{ backgroundColor: color }}
                  aria-hidden="true"
                />
                <span>{name}</span>
                <span>
                  {proportion.toFixed(1)}% · {formatKrw(revenue)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

export function TopProductsChart({
  products,
}: {
  products: { id: string; name: string; quantity: number; revenue: number }[]
}) {
  const maximum = products[0]?.quantity ?? 0
  return (
    <section className={styles.panel}>
      <h2>판매 수량 TOP 5</h2>
      {maximum === 0 ? (
        <p className={styles.secondary}>
          선택한 기간에 판매된 상품이 없습니다.
        </p>
      ) : (
        <ol className={styles.horizontalList}>
          {products.map(({ id, name, quantity, revenue }) => (
            <li
              key={id}
              title={`${name} · ${quantity}개 · ${formatKrw(revenue)}`}
            >
              <div className={styles.horizontalLabel}>
                <span>{name}</span>
                <span>
                  {quantity.toLocaleString('ko-KR')}개 · {formatKrw(revenue)}
                </span>
              </div>
              <div className={styles.horizontalTrack} aria-hidden="true">
                <span
                  className={styles.horizontalBar}
                  style={{ width: `${(quantity / maximum) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

const stockLevels = [
  { key: 'soldOut', label: '품절', color: 'var(--danger)' },
  { key: 'low', label: '재고 1~3개', color: 'var(--accent)' },
  { key: 'available', label: '재고 4개 이상', color: 'var(--muted)' },
] as const

export function StockChart({
  stock,
}: {
  stock: {
    key: string
    name: string
    soldOut: number
    low: number
    available: number
  }[]
}) {
  return (
    <section className={styles.panel}>
      <h2>향 계열별 현재 재고 상태</h2>
      {stock.length === 0 ? (
        <p className={styles.secondary}>판매 중인 향수가 없습니다.</p>
      ) : (
        <>
          <ul className={styles.stockLegend}>
            {stockLevels.map(({ key, label, color }) => (
              <li key={key}>
                <span
                  className={styles.swatch}
                  style={{ backgroundColor: color }}
                  aria-hidden="true"
                />{' '}
                {label}
              </li>
            ))}
          </ul>
          <ul className={styles.horizontalList}>
            {stock.map(({ key, name, ...counts }) => {
              const total = counts.soldOut + counts.low + counts.available
              return (
                <li key={key}>
                  <div className={styles.horizontalLabel}>
                    <span>{name}</span>
                    <span>
                      {stockLevels
                        .map((level) => `${level.label} ${counts[level.key]}종`)
                        .join(' · ')}
                    </span>
                  </div>
                  <div className={styles.horizontalTrack} aria-hidden="true">
                    {stockLevels.map((level) => (
                      <span
                        key={level.key}
                        title={`${name} · ${level.label} ${counts[level.key]}종`}
                        className={styles.horizontalBar}
                        style={{
                          width: `${(counts[level.key] / total) * 100}%`,
                          backgroundColor: level.color,
                        }}
                      />
                    ))}
                  </div>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </section>
  )
}
