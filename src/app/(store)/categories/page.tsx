import type { Metadata } from 'next'
import Link from 'next/link'
import { ProductPhoto } from '@/features/catalog/components/product-photo'
import type { families } from '@/features/catalog/types'
import { listCatalogFamilies } from '@/features/catalog/queries'
import styles from '@/features/editorial/editorial.module.css'

export const metadata: Metadata = {
  title: '향수 카테고리',
  description:
    '플로럴, 우디, 시트러스, 앰버, 프레시. 다섯 가지 향 계열을 둘러보세요.',
}

const familyNotes: Record<(typeof families)[number]['slug'], string> = {
  floral: '장미 · 아이리스 · 피오니',
  woody: '시더 · 샌달우드 · 베티버',
  citrus: '베르가모트 · 유자 · 자몽',
  amber: '바닐라 · 벤조인 · 통카',
  fresh: '세이지 · 그린 티 · 머스크',
}

export default async function CategoriesPage() {
  const families = await listCatalogFamilies()
  return (
    <div className={`container ${styles.page}`}>
      <header className={styles.categoryHeader}>
        <div>
          <p className={styles.kicker}>Scent Families</p>
          <h1 className={styles.title}>향의 계열</h1>
        </div>
        <p className={styles.lede}>
          꽃잎의 부드러움부터 마른 나무와 따뜻한 수지까지. 마음이 가는 계열을
          골라 그 향을 담은 향수를 둘러보세요.
        </p>
      </header>

      <ul className={styles.categories} aria-label="향 계열별 향수">
        {families.map((family) => (
          <li className={styles.category} key={family.slug}>
            <Link
              className={styles.familyLink}
              href={`/perfumes?family=${family.slug}`}
              aria-labelledby={`family-${family.slug}`}
            >
              <div className={styles.familyMedia} aria-hidden="true">
                <ProductPhoto family={family.slug} alt="" />
              </div>
              <div className={styles.familyCopy}>
                <h2 id={`family-${family.slug}`}>{family.name}</h2>
                <p>{family.notes}</p>
                <p className={styles.ingredients}>{familyNotes[family.slug]}</p>
                <span className={styles.familyArrow} aria-hidden="true">
                  ↗
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <section className={styles.categoryQuiz} aria-labelledby="category-quiz">
        <div>
          <h2 className={styles.secondTitle} id="category-quiz">
            어떤 향부터 만나볼까요?
          </h2>
          <p className={styles.lede}>
            다섯 문항에 답하고 내 취향에 맞는 향수를 확인하세요.
          </p>
        </div>
        <Link className="button-outline" href="/quiz">
          향수 취향 테스트 <span aria-hidden="true">→</span>
        </Link>
      </section>
    </div>
  )
}
