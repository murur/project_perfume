import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ProductPhoto } from '@/features/catalog/components/product-photo'
import { listCatalogFamilies, listProducts } from '@/features/catalog/queries'
import { formatPrice } from '@/features/catalog/types'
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
  const families = await listCatalogFamilies()
  const highestScore = Math.max(...Object.values(scores))
  const strongestFamilies = families.filter(
    ({ slug }) => scores[slug] === highestScore,
  )

  return (
    <div className={`container ${styles.shell}`}>
      <header className={styles.intro}>
        <div className={styles.introCopy}>
          <p className="eyebrow">Scent Profile</p>
          <h1 className={`page-title ${styles.title}`}>향수 취향 테스트</h1>
          <p className={styles.lede}>
            첫 향부터 오래 남는 잔향까지. 다섯 가지 질문에 답하고 내 취향에 맞는
            향수를 만나보세요.
          </p>
          <a
            className="text-link"
            href={submitted ? '#quiz-results' : '#quiz-questions'}
          >
            {submitted ? '내 결과 보기' : '테스트 시작'}{' '}
            <span aria-hidden="true">↓</span>
          </a>
        </div>
        <div className={styles.introImage}>
          <Image
            src="/images/sillage-bottles.webp"
            alt="서로 다른 색과 소재의 향수 보틀 여섯 가지"
            fill
            sizes="(max-width: 640px) 95vw, (max-width: 1040px) 42vw, 30vw"
          />
        </div>
      </header>

      {submitted && (
        <section
          className={styles.results}
          id="quiz-results"
          aria-labelledby="quiz-result-title"
        >
          <header className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle} id="quiz-result-title">
              나의 향 취향
            </h2>
            <div className={styles.textActions}>
              <a className="text-link" href="#quiz-questions">
                답변 수정
              </a>
              <Link className="text-link" href="/quiz">
                다시 시작
              </Link>
            </div>
          </header>
          {complete ? (
            <>
              <div className={styles.profile}>
                <div>
                  <p className={styles.profileLabel}>가장 잘 맞는 향 계열</p>
                  <p className={styles.familyTitle}>
                    {strongestFamilies.map(({ name }) => name).join(' · ')}
                  </p>
                  <p className={styles.lede}>
                    {strongestFamilies.map(({ notes }) => notes).join(' · ')}
                  </p>
                </div>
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
              </div>
              {recommendations.length > 0 && (
                <div className={styles.recommendationPanel}>
                  <h3 className={styles.subheading}>
                    추천 향수 TOP {recommendations.length}
                  </h3>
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
                          <Link
                            href={`/perfumes/${product.slug}`}
                            className={styles.cardLink}
                            aria-label={`${product.name} 상세 보기`}
                          >
                            <div className={styles.cardImage}>
                              <ProductPhoto
                                family={product.family_slug}
                                src={product.image_url}
                                alt={
                                  product.image_url
                                    ? product.name
                                    : `${product.family_name} 계열 연출 이미지`
                                }
                              />
                            </div>
                            <div className={styles.cardCopy}>
                              <p className={styles.meta}>{product.brand}</p>
                              <h4>{product.name}</h4>
                              <p className={styles.meta}>
                                {product.family_name} · 선호 점수{' '}
                                {product.score}점
                              </p>
                              {distinctNotes && (
                                <p className={styles.meta}>{distinctNotes}</p>
                              )}
                              <div className={styles.cardPrice}>
                                <span>{formatPrice(product.price_krw)}</span>
                                <span aria-hidden="true">↗</span>
                              </div>
                            </div>
                          </Link>
                        </li>
                      )
                    })}
                  </ol>
                </div>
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

      <section
        className={styles.questionnaire}
        id="quiz-questions"
        aria-labelledby="quiz-questions-title"
      >
        <header className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle} id="quiz-questions-title">
            향 취향 질문
          </h2>
          <p className={styles.instructions}>문항마다 한 가지를 선택하세요.</p>
        </header>
        <form className={styles.form} action="/quiz#quiz-results" method="get">
          <div className={styles.questions}>
            {questions.map((question, questionIndex) => (
              <fieldset className={styles.question} key={question.id}>
                <legend className={styles.legend}>
                  <span className={styles.questionNumber} aria-hidden="true">
                    {String(questionIndex + 1).padStart(2, '0')}
                  </span>
                  {question.label}
                </legend>
                <div className={styles.answers}>
                  {question.options.map((option, optionIndex) => (
                    <label className={styles.answer} key={option.value}>
                      <input
                        name={question.id}
                        type="radio"
                        value={option.value}
                        defaultChecked={selected[question.id] === option.value}
                        required={optionIndex === 0}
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
              추천 향수 보기 <span aria-hidden="true">↗</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
