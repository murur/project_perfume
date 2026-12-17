import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  getModerationMember,
  moderationPage,
  moderationPageSize,
} from '@/features/admin/moderation-queries'
import { manageMember } from '@/features/admin/moderation'
import { ModerationForm } from '@/features/admin/moderation-form'
import {
  formatKrw,
  formatOrderDate,
  orderStatusLabels,
} from '@/features/orders/presentation'
import { isUuid } from '@/features/orders/types'
import styles from '@/features/admin/admin.module.css'

export const metadata: Metadata = { title: '관리자 회원 상세' }

export default async function AdminMemberDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ page?: string | string[] }>
}) {
  const [{ id }, { page: rawPage }] = await Promise.all([params, searchParams])
  if (!isUuid(id)) notFound()
  const page = moderationPage(rawPage)
  const data = await getModerationMember(id, page)
  if (!data) notFound()
  const { member, orders } = data
  const active = member.status === 'active'

  return (
    <>
      <div className={styles.header}>
        <div>
          <h1 className="page-title">회원 상세</h1>
          <p className={styles.meta}>
            {member.name} · {member.username}
          </p>
        </div>
        <Link className="button-outline" href="/admin/members">
          회원 목록
        </Link>
      </div>
      <div className={styles.list}>
        <section className={styles.panel} aria-labelledby="member-info">
          <h2 className={styles.sectionTitle} id="member-info">
            계정 정보
          </h2>
          <dl className={styles.details}>
            <div>
              <dt>이름</dt>
              <dd>{member.name}</dd>
            </div>
            <div>
              <dt>아이디</dt>
              <dd>{member.username}</dd>
            </div>
            <div>
              <dt>이메일</dt>
              <dd>{member.email}</dd>
            </div>
            <div>
              <dt>연락처</dt>
              <dd>{member.phone || '등록되지 않음'}</dd>
            </div>
            <div>
              <dt>주소</dt>
              <dd>{member.address || '등록되지 않음'}</dd>
            </div>
            <div>
              <dt>가입 시각</dt>
              <dd>
                <time dateTime={member.createdAt.toISOString()}>
                  {formatOrderDate(member.createdAt)}
                </time>
              </dd>
            </div>
            <div>
              <dt>상태</dt>
              <dd>
                {member.role === 'admin' ? '관리자' : active ? '활성' : '정지'}
              </dd>
            </div>
          </dl>
          {member.role === 'customer' && (
            <ModerationForm
              action={manageMember}
              label={active ? '계정 정지' : '정지 해제'}
              confirmText={
                active
                  ? '계정을 정지하고 현재 로그인 세션을 종료할까요?'
                  : undefined
              }
            >
              <input type="hidden" name="id" value={id} />
              <input
                type="hidden"
                name="operation"
                value={active ? 'suspend' : 'restore'}
              />
            </ModerationForm>
          )}
        </section>
        <section className={styles.panel} aria-labelledby="member-orders">
          <h2 className={styles.sectionTitle} id="member-orders">
            회원 주문 내역
          </h2>
          {orders.length === 0 ? (
            <p className={styles.meta}>표시할 주문 내역이 없습니다.</p>
          ) : (
            <ul className={styles.orderLines}>
              {orders.slice(0, moderationPageSize).map((order) => (
                <li key={order.id}>
                  <div className="min-w-0">
                    <Link
                      className="text-link wrap-anywhere"
                      href={`/admin/orders/${order.id}`}
                    >
                      {order.id}
                    </Link>
                    <p className={styles.meta}>
                      <time dateTime={order.createdAt.toISOString()}>
                        {formatOrderDate(order.createdAt)}
                      </time>
                    </p>
                  </div>
                  <span>
                    {orderStatusLabels[order.status]} ·{' '}
                    {formatKrw(order.totalKrw)}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <nav className={styles.actions} aria-label="회원 주문 페이지">
            {page > 1 && (
              <Link href={`?page=${page - 1}`} className="text-link">
                이전
              </Link>
            )}
            {orders.length > moderationPageSize && (
              <Link href={`?page=${page + 1}`} className="text-link">
                다음
              </Link>
            )}
          </nav>
        </section>
      </div>
    </>
  )
}
