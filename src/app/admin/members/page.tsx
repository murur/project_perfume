import type { Metadata } from 'next'
import Link from 'next/link'
import { manageMember } from '@/features/admin/moderation'
import { ModerationForm } from '@/features/admin/moderation-form'
import {
  getModerationMembers,
  moderationPage,
  moderationPageSize,
} from '@/features/admin/moderation-queries'
import styles from '@/features/admin/admin.module.css'

export const metadata: Metadata = { title: '관리자 회원 관리' }

export default async function AdminMembersPage({
  searchParams,
}: PageProps<'/admin/members'>) {
  const { q: raw, page: rawPage } = await searchParams
  const q = typeof raw === 'string' ? raw.trim().slice(0, 100) : ''
  const page = moderationPage(rawPage)
  const rows = await getModerationMembers(q, page)
  const href = (target: number) =>
    `?${new URLSearchParams({ q, page: String(target) })}`
  return (
    <>
      <div className={styles.header}>
        <h1 className="page-title">회원 관리</h1>
      </div>
      <form action="/admin/members" className={`${styles.actions} mb-6`}>
        <label className={styles.label}>
          회원 검색
          <input
            name="q"
            defaultValue={q}
            maxLength={100}
            placeholder="아이디, 이름, 이메일"
          />
        </label>
        <button className="button button-outline">검색</button>
      </form>
      <div className={styles.list}>
        {!rows.length && <p className="notice">표시할 회원이 없습니다.</p>}
        {rows.slice(0, moderationPageSize).map((member) => (
          <article key={member.id} className={styles.panel}>
            <div className="wrap-anywhere">
              <h2 className={styles.sectionTitle}>
                {member.name} · {member.username}
              </h2>
              <p className={styles.meta}>
                {member.email} ·{' '}
                {member.role === 'admin'
                  ? '관리자'
                  : member.status === 'active'
                    ? '활성'
                    : '정지'}
              </p>
            </div>
            <Link
              className="text-link"
              href={`/admin/members/${member.id}`}
              aria-label={`${member.name} 회원 상세`}
            >
              회원 상세
            </Link>
            {member.role === 'customer' && (
              <div className={styles.formGrid}>
                <ModerationForm action={manageMember} label="아이디 변경">
                  <input type="hidden" name="id" value={member.id} />
                  <input type="hidden" name="operation" value="rename" />
                  <label className={styles.label}>
                    로그인 아이디
                    <input
                      name="username"
                      defaultValue={member.username}
                      required
                      minLength={3}
                      maxLength={40}
                    />
                  </label>
                </ModerationForm>
                <ModerationForm
                  action={manageMember}
                  label={member.status === 'active' ? '계정 정지' : '정지 해제'}
                  confirmText={
                    member.status === 'active'
                      ? '계정을 정지하고 현재 로그인 세션을 종료할까요?'
                      : undefined
                  }
                >
                  <input type="hidden" name="id" value={member.id} />
                  <input
                    type="hidden"
                    name="operation"
                    value={member.status === 'active' ? 'suspend' : 'restore'}
                  />
                </ModerationForm>
                <ModerationForm
                  action={manageMember}
                  label="계정 삭제"
                  confirmText="회원의 로그인 정보, 후기, 장바구니를 삭제할까요? 주문은 익명으로 남습니다."
                >
                  <input type="hidden" name="id" value={member.id} />
                  <input type="hidden" name="operation" value="delete" />
                </ModerationForm>
              </div>
            )}
          </article>
        ))}
      </div>
      <nav className="mt-5 flex gap-4" aria-label="회원 페이지">
        {page > 1 && (
          <Link href={href(page - 1)} className="text-link">
            이전
          </Link>
        )}
        {rows.length > moderationPageSize && (
          <Link href={href(page + 1)} className="text-link">
            다음
          </Link>
        )}
      </nav>
    </>
  )
}
