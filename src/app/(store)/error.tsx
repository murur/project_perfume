'use client'

import Link from 'next/link'

export default function StoreError({ reset }: { reset: () => void }) {
  return (
    <div className="container empty-state not-found" role="alert">
      <h1 className="page-title">화면을 불러오지 못했습니다</h1>
      <p>잠시 후 다시 시도해 주세요.</p>
      <div className="button-row">
        <button type="button" onClick={reset} className="button">
          다시 시도
        </button>
        <Link href="/" className="button button-outline">
          홈으로
        </Link>
      </div>
    </div>
  )
}
