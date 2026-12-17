import { changeCategory } from '@/features/admin/moderation'
import { ModerationForm } from '@/features/admin/moderation-form'
import { getModerationCategories } from '@/features/admin/moderation-queries'
import styles from '@/features/admin/admin.module.css'

export default async function AdminCategoriesPage() {
  const categories = await getModerationCategories()
  return (
    <>
      <div className={styles.header}>
        <h1 className="page-title">카테고리 관리</h1>
      </div>
      <p className="mb-5">
        기존 향 계열의 표시 이름을 바꿉니다. 상품 연결과 추천 기준은 유지됩니다.
      </p>
      <div className={styles.dashboard}>
        {categories.map((item) => (
          <section className={styles.panel} key={item.slug}>
            <ModerationForm action={changeCategory} label="이름 저장">
              <input type="hidden" name="slug" value={item.slug} />
              <label className={styles.label}>
                계열 이름 ({item.slug})
                <input
                  name="name"
                  defaultValue={item.name}
                  required
                  maxLength={40}
                />
              </label>
            </ModerationForm>
          </section>
        ))}
      </div>
    </>
  )
}
