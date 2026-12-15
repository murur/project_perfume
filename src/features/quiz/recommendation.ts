import { families } from '@/features/catalog/types'
import { questions, type Family } from './questions'

type Candidate = {
  slug: string
  family_slug: string
  price_krw: number
  stock: number
}

const familyIds = families.map((family) => family.slug)

export const maxFamilyScore = Math.max(
  ...familyIds.map((family) =>
    questions.reduce(
      (total, question) =>
        total +
        Math.max(
          ...question.options.map((option) => option.weights[family] ?? 0),
        ),
      0,
    ),
  ),
)

export function readQuizAnswers(
  query: Record<string, string | string[] | undefined>,
) {
  const selected: Record<string, string> = {}
  const scores: Record<Family, number> = {
    citrus: 0,
    floral: 0,
    woody: 0,
    amber: 0,
    fresh: 0,
  }
  const submitted = questions.some(
    (question) => query[question.id] !== undefined,
  )

  for (const question of questions) {
    const answer = question.options.find(
      (option) => option.value === query[question.id],
    )
    if (!answer) continue

    selected[question.id] = answer.value
    for (const family of familyIds)
      scores[family] += answer.weights[family] ?? 0
  }

  return {
    submitted,
    selected,
    scores,
    complete: Object.keys(selected).length === questions.length,
  }
}

export function rankPerfumes<T extends Candidate>(
  products: readonly T[],
  scores: Record<Family, number>,
) {
  // 점수가 같으면 가격과 상품 주소를 비교해 같은 응답에서 순서를 유지합니다.
  return products
    .filter(
      (product) =>
        product.stock > 0 && Object.hasOwn(scores, product.family_slug),
    )
    .map((product) => ({
      ...product,
      score: scores[product.family_slug as Family],
    }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.price_krw - b.price_krw ||
        a.slug.localeCompare(b.slug, 'en'),
    )
    .slice(0, 3)
}
