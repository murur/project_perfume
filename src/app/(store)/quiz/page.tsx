import type { Metadata } from 'next'
import Link from 'next/link'
import { listProducts } from '@/features/catalog/queries'
import { families, formatPrice } from '@/features/catalog/types'
import styles from '@/features/quiz/quiz.module.css'
import { questions } from '@/features/quiz/questions'
import {
  maxFamilyScore,
  rankPerfumes,
  readQuizAnswers,
} from '@/features/quiz/recommendation'

export const metadata: Metadata = {
  title: '향수 취향 테스트',
  description: '다섯 가지 질문에 답하고 취향에 맞는 니치 향수를 찾아보세요.',
}

export default async function QuizPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { submitted, selected, scores, complete } = readQuizAnswers(
    await searchParams,
  )
  const recommendations = complete
    ? rankPerfumes(await listProducts({ inStock: true }), scores)
    : []

  return (
    <div className={`container ${styles.shell}`}>
      <header className={styles.intro}>
        <p className="eyebrow">SILLAGE 향수 큐레이션</p>
        <h1 className="page-title">향수 취향 테스트</h1>
        <p className={styles.lede}>
          다섯 가지 질문에 답하면, 응답에 맞는 향 계열과 지금 구매할 수 있는
          향수를 추천합니다.
        </p>
      </header>

      <form className={styles.form} action="/quiz#quiz-results" method="get">
        <div className={styles.questions}>
          {questions.map((question) => (
            <fieldset className={styles.question} key={question.id}>
              <legend className={styles.legend}>{question.label}</legend>
              <div className={styles.answers}>
                {question.options.map((option, index) => (
                  <label className={styles.answer} key={option.value}>
                    <input
                      name={question.id}
                      type="radio"
                      value={option.value}
                      defaultChecked={selected[question.id] === option.value}
                      required={index === 0}
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
        <div className={styles.actions}>
          <button className="button" type="submit">
            추천 향수 보기
          </button>
          {submitted && (
            <Link className="button-outline" href="/quiz">
              다시 시작
            </Link>
          )}
        </div>
      </form>

      {submitted && (
        <section
          className={styles.results}
          id="quiz-results"
          aria-labelledby="quiz-result-title"
        >
          <h2 className={styles.sectionTitle} id="quiz-result-title">
            나의 향 취향
          </h2>
          {complete ? (
            <>
              <ul className={styles.meters} aria-label="향 계열별 선호 점수">
                {families.map(({ slug, name }) => (
                  <li className={styles.meterRow} key={slug}>
                    <span>{name}</span>
                    <meter
                      aria-label={`${name} 선호 점수`}
                      min={0}
                      max={maxFamilyScore}
                      value={scores[slug]}
                    />
                    <span className={styles.score}>{scores[slug]}점</span>
                  </li>
                ))}
              </ul>
              {recommendations.length > 0 && (
                <ol className={styles.recommendations} aria-label="추천 향수">
                  {recommendations.map((product) => {
                    const notes = [
                      ...product.top_notes,
                      ...product.middle_notes,
                      ...product.base_notes,
                    ]
                    const distinctNotes = [...new Set(notes)]
                      .slice(0, 2)
                      .join(' · ')
                    return (
                      <li className={styles.card} key={product.slug}>
                        <p className={styles.meta}>{product.brand}</p>
                        <h3>{product.name}</h3>
                        <p>
                          {product.family_name} · 선호 점수 {product.score}점
                        </p>
                        {distinctNotes && (
                          <p className={styles.meta}>
                            주요 노트 {distinctNotes}
                          </p>
                        )}
                        <p>{formatPrice(product.price_krw)}</p>
                        <Link
                          href={`/perfumes/${product.slug}`}
                          aria-label={`${product.name} 상세 보기`}
                        >
                          향수 보기
                        </Link>
                      </li>
                    )
                  })}
                </ol>
              )}
              {recommendations.length < 3 && (
                <p className="notice">
                  {recommendations.length === 0
                    ? '현재 추천할 수 있는 판매 상품이 없습니다.'
                    : `현재 판매 중인 향수에서 ${recommendations.length}개를 찾았습니다.`}
                </p>
              )}
            </>
          ) : (
            <p className="notice" role="alert">
              다섯 질문에 모두 답하면 향수 추천을 볼 수 있습니다.
            </p>
          )}
        </section>
      )}
    </div>
  )
}
