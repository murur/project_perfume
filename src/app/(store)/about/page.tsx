import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import styles from '@/features/editorial/editorial.module.css'

export const metadata: Metadata = {
  title: '브랜드 소개',
  description: '향의 자취에서 시작한 니치 향수 편집숍 SILLAGE를 소개합니다.',
}

export default function AboutPage() {
  return (
    <article className={`container ${styles.page}`}>
      <header className={styles.aboutHero}>
        <div className={styles.aboutCopy}>
          <p className={styles.kicker}>About SILLAGE</p>
          <h1 className={styles.title}>
            <span>향이 지나간</span>
            <span>자리</span>
          </h1>
          <p className={styles.lede}>
            SILLAGE라는 이름에는 누군가 지나간 뒤 공기 중에 남는 향의 자취를
            담았습니다. 어떤 향이 나에게 오래 남는지 궁금할 때 찾아오는 니치
            향수 편집숍입니다.
          </p>
          <div className={styles.actions}>
            <Link className="button" href="/perfumes">
              컬렉션 보기 <span aria-hidden="true">↗</span>
            </Link>
            <Link className={styles.textLink} href="/quiz">
              내 취향 찾기 <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
        <div className={styles.aboutImage}>
          <Image
            src="/images/sillage-amber.webp"
            alt="따뜻한 빛이 비치는 SILLAGE 앰버 향수 보틀"
            fill
            sizes="(max-width: 740px) 100vw, 54vw"
            preload
          />
        </div>
      </header>

      <section className={styles.aboutNotes} aria-labelledby="sillage-notes">
        <div>
          <h2 className={styles.secondTitle} id="sillage-notes">
            첫 향에서 잔향까지
          </h2>
          <p className={styles.lede}>
            SILLAGE는 향수를 다섯 계열로 나누고, 시간이 흐르면서 어떤 향이
            드러나는지 설명합니다. 익숙한 향 계열에서 시작해 마음에 드는 노트를
            살펴보세요.
          </p>
          <Link className={styles.textLink} href="/categories">
            향 계열 살펴보기 <span aria-hidden="true">→</span>
          </Link>
        </div>
        <dl className={styles.notes}>
          <div>
            <dt>탑 노트</dt>
            <dd>향수를 뿌린 직후 느껴지는 첫인상</dd>
          </div>
          <div>
            <dt>미들 노트</dt>
            <dd>첫 향이 잦아든 뒤 드러나는 향의 중심</dd>
          </div>
          <div>
            <dt>베이스 노트</dt>
            <dd>시간이 지나 피부에 남는 마지막 향</dd>
          </div>
        </dl>
      </section>
    </article>
  )
}
