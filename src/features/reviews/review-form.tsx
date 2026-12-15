'use client'

import { useActionState, useState } from 'react'
import { saveReview } from './actions'
import styles from './reviews.module.css'
import type { OwnReview, ReviewFormState } from './types'

const initialState: ReviewFormState = {}

export function ReviewForm({
  productSlug,
  ownReview,
}: {
  productSlug: string
  ownReview: OwnReview | null
}) {
  const [state, formAction, pending] = useActionState(saveReview, initialState)
  const [rating, setRating] = useState(ownReview?.rating.toString() ?? '')
  const [body, setBody] = useState(ownReview?.body ?? '')

  return (
    <form action={formAction} className={styles.form} aria-busy={pending}>
      <input type="hidden" name="productSlug" value={productSlug} />
      <label className="field">
        <span>별점</span>
        <select
          name="rating"
          value={rating}
          onChange={(event) => setRating(event.target.value)}
          required
        >
          <option value="">별점을 선택해 주세요</option>
          <option value="5">5점</option>
          <option value="4">4점</option>
          <option value="3">3점</option>
          <option value="2">2점</option>
          <option value="1">1점</option>
        </select>
      </label>
      <label className="field">
        <span>후기</span>
        <textarea
          name="body"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          rows={5}
          maxLength={2000}
          aria-describedby="review-body-hint"
          required
        />
        <span id="review-body-hint" className={styles.hint}>
          향을 경험한 이야기를 10~1,000자로 적어 주세요.
        </span>
      </label>
      {state.message && (
        <p className="notice" role="alert">
          {state.message}
        </p>
      )}
      <button type="submit" className="button" disabled={pending}>
        {pending ? '저장 중…' : ownReview ? '후기 수정' : '후기 등록'}
      </button>
    </form>
  )
}
