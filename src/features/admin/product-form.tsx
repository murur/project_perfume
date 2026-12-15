'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { saveProduct } from './actions'
import { emptyProductForm, intLimit } from './product-form-data'
import type { AdminProduct, Family } from './queries'
import styles from './admin.module.css'

export function ProductForm({
  product,
  families,
}: {
  product?: AdminProduct
  families: Family[]
}) {
  const [state, action, pending] = useActionState(
    saveProduct.bind(null, product?.id ?? null),
    {
      values: product
        ? {
            slug: product.slug,
            brand: product.brand,
            name: product.name,
            family: product.family_slug,
            description: product.description,
            volume: String(product.volume_ml),
            price: String(product.price_krw),
            stock: String(product.stock),
            topNotes: product.top_notes.join(', '),
            middleNotes: product.middle_notes.join(', '),
            baseNotes: product.base_notes.join(', '),
            seasons: product.seasons.join(', '),
            longevity: product.longevity ?? '',
            imageUrl: product.image_url ?? '',
            sourceUrl: product.source_url ?? '',
          }
        : emptyProductForm,
    },
  )
  const values = state.values

  return (
    <form className={`form-panel ${styles.panel}`} action={action}>
      <div className={styles.formGrid}>
        <label className={styles.label}>
          상품명
          <input
            className="field"
            name="name"
            defaultValue={values.name}
            maxLength={100}
            required
          />
        </label>
        <label className={styles.label}>
          브랜드
          <input
            className="field"
            name="brand"
            defaultValue={values.brand}
            maxLength={100}
            required
          />
        </label>
        <label className={styles.label}>
          상품 주소
          <input
            className="field"
            name="slug"
            defaultValue={values.slug}
            placeholder="eau-de-bois"
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            maxLength={80}
            readOnly={Boolean(product)}
            required
          />
        </label>
        <label className={styles.label}>
          향 계열
          <select
            className="field"
            name="family"
            defaultValue={values.family}
            required
          >
            <option value="">향 계열 선택</option>
            {families.map((family) => (
              <option key={family.slug} value={family.slug}>
                {family.name}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.label}>
          용량 (ml)
          <input
            className="field"
            name="volume"
            type="number"
            min={1}
            max={intLimit}
            defaultValue={values.volume}
            required
          />
        </label>
        <label className={styles.label}>
          가격 (원)
          <input
            className="field"
            name="price"
            type="number"
            min={1}
            max={intLimit}
            defaultValue={values.price}
            required
          />
        </label>
        {!product && (
          <label className={styles.label}>
            초기 재고
            <input
              className="field"
              name="stock"
              type="number"
              min={0}
              max={intLimit}
              defaultValue={values.stock}
              required
            />
          </label>
        )}
        <label className={styles.label}>
          지속력
          <input
            className="field"
            name="longevity"
            defaultValue={values.longevity}
            maxLength={80}
          />
        </label>
        <label className={styles.label}>
          추천 계절 (쉼표로 구분)
          <input
            className="field"
            name="seasons"
            defaultValue={values.seasons}
            maxLength={300}
          />
        </label>
        <label className={styles.label}>
          탑 노트 (쉼표로 구분)
          <input
            className="field"
            name="topNotes"
            defaultValue={values.topNotes}
            maxLength={300}
          />
        </label>
        <label className={styles.label}>
          미들 노트 (쉼표로 구분)
          <input
            className="field"
            name="middleNotes"
            defaultValue={values.middleNotes}
            maxLength={300}
          />
        </label>
        <label className={styles.label}>
          베이스 노트 (쉼표로 구분)
          <input
            className="field"
            name="baseNotes"
            defaultValue={values.baseNotes}
            maxLength={300}
          />
        </label>
        <label className={`${styles.label} ${styles.full}`}>
          설명
          <textarea
            className="field"
            name="description"
            rows={4}
            defaultValue={values.description}
            maxLength={3000}
          />
        </label>
        <label className={styles.label}>
          이미지 주소
          <input
            className="field"
            name="imageUrl"
            type="url"
            defaultValue={values.imageUrl}
            maxLength={1800}
          />
        </label>
        <label className={styles.label}>
          상품 출처
          <input
            className="field"
            name="sourceUrl"
            type="url"
            defaultValue={values.sourceUrl}
            maxLength={1800}
          />
        </label>
      </div>

      {state.message && (
        <p className="notice" role="alert">
          {state.message}
        </p>
      )}
      <div className={styles.actions}>
        <button className="button" type="submit" disabled={pending}>
          {pending ? '저장 중…' : product ? '상품 정보 저장' : '비공개로 등록'}
        </button>
        <Link className="button-outline" href="/admin/products">
          상품 목록
        </Link>
      </div>
    </form>
  )
}
