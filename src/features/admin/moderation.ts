'use server'

import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/features/auth/session'
import { anonymizeMember } from '@/features/auth/account-data'
import { isUsername } from '@/features/auth/validation'
import { isUuid } from '@/features/orders/types'
import { getSql } from '@/lib/db'

export async function changeCategory(_: string, form: FormData) {
  await requireAdmin()
  const slug = String(form.get('slug') ?? '')
  const name = String(form.get('name') ?? '').trim()
  if (
    !/^[a-z0-9]+$/.test(slug) ||
    !name ||
    name.length > 40 ||
    /\p{Cc}/u.test(name)
  )
    return '계열 이름을 1~40자로 입력해 주세요.'
  try {
    const [row] = await getSql()`
      update sillage.fragrance_families set name = ${name}
      where slug = ${slug} returning slug
    `
    if (!row) return '수정할 계열이 없습니다.'
  } catch {
    return '카테고리를 저장하지 못했습니다.'
  }
  for (const path of [
    '/',
    '/categories',
    '/perfumes',
    '/quiz',
    '/admin/categories',
    '/admin/products',
  ])
    revalidatePath(path)
  revalidatePath('/perfumes/[slug]', 'page')
  return '카테고리 이름을 저장했습니다.'
}

export async function moderateReview(_: string, form: FormData) {
  await requireAdmin()
  const id = String(form.get('id') ?? '')
  const operation = form.get('operation')
  if (!isUuid(id) || !['hide', 'show', 'delete'].includes(String(operation)))
    return '후기 요청을 확인해 주세요.'
  try {
    const sql = getSql()
    const [row] =
      operation === 'delete'
        ? await sql<{ slug: string }[]>`
          delete from sillage.reviews r using sillage.products p
          where r.id = ${id} and p.id = r.product_id returning p.slug
        `
        : await sql<{ slug: string }[]>`
          update sillage.reviews r set hidden = ${operation === 'hide'}
          from sillage.products p
          where r.id = ${id} and p.id = r.product_id returning p.slug
        `
    if (!row) return '해당 후기가 없습니다.'
    revalidatePath(`/perfumes/${row.slug}`)
  } catch {
    return '후기 상태를 변경하지 못했습니다.'
  }
  revalidatePath('/reviews')
  revalidatePath('/admin/reviews')
  return operation === 'delete'
    ? '후기를 삭제했습니다.'
    : '후기 공개 상태를 변경했습니다.'
}

export async function manageMember(_: string, form: FormData) {
  const admin = await requireAdmin()
  const id = String(form.get('id') ?? '')
  const operation = form.get('operation')
  if (!isUuid(id) || id === admin.id)
    return '이 계정은 여기서 변경할 수 없습니다.'
  if (!['rename', 'suspend', 'restore', 'delete'].includes(String(operation)))
    return '회원 요청을 확인해 주세요.'
  const sql = getSql()
  try {
    const message = await sql.begin(async (tx) => {
      const [member] = await tx<{ status: string }[]>`
        select status from sillage.users where id = ${id} and role = 'customer'
          and status <> 'deleted' for update
      `
      if (!member) return '변경할 회원이 없습니다.'
      if (operation === 'rename') {
        const username = String(form.get('username') ?? '')
          .trim()
          .toLowerCase()
        if (!isUsername(username) || username.startsWith('member-'))
          return '아이디는 영문 소문자·숫자·-·_로 3~40자이며 member-로 시작할 수 없습니다.'
        await tx`update sillage.users set username = ${username} where id = ${id}`
        return '아이디를 변경했습니다.'
      }
      if (operation === 'restore') {
        await tx`update sillage.users set status = 'active' where id = ${id}`
        return '계정 정지를 해제했습니다.'
      }
      if (operation === 'suspend') {
        await tx`delete from sillage.sessions where user_id = ${id}`
        await tx`update sillage.users set status = 'suspended' where id = ${id}`
        return '계정을 정지하고 로그인 세션을 종료했습니다.'
      }
      await anonymizeMember(tx, id)
      return '계정을 삭제했습니다. 기존 주문은 익명으로 남습니다.'
    })
    revalidatePath('/admin/members')
    revalidatePath(`/admin/members/${id}`)
    if (operation === 'delete') {
      revalidatePath('/admin/reviews')
      revalidatePath('/reviews')
      revalidatePath('/perfumes/[slug]', 'page')
      revalidatePath('/admin')
      revalidatePath('/admin/orders')
      revalidatePath('/admin/orders/[id]', 'page')
    }
    return message
  } catch (error) {
    if (
      error &&
      typeof error === 'object' &&
      'code' in error &&
      error.code === '23505'
    )
      return '이미 사용 중인 아이디입니다.'
    return '회원 정보를 변경하지 못했습니다.'
  }
}
