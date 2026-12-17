'use server'

import { redirect } from 'next/navigation'
import { getSql } from '@/lib/db'
import { hashPassword } from './password'
import { recoveryHash, recoveryTokenPattern } from './recovery'
import { validPassword } from './validation'

export async function resetPassword(_: string, form: FormData) {
  const token = String(form.get('token') ?? '')
  const password = String(form.get('password') ?? '')
  const invalid = '링크가 만료되었거나 이미 사용되었습니다.'
  if (!recoveryTokenPattern.test(token)) return invalid
  if (!validPassword(password)) return '비밀번호를 15~128자로 입력해 주세요.'
  if (password !== form.get('confirmation'))
    return '비밀번호 확인이 일치하지 않습니다.'

  try {
    const sql = getSql()
    const hash = recoveryHash(token)
    const [candidate] = await sql<{ user_id: string }[]>`
      select user_id from sillage.account_recovery where token_hash = ${hash} and expires_at > now()
    `
    if (!candidate) return invalid
    const passwordHash = await hashPassword(password)
    const changed = await sql.begin(async (tx) => {
      const [user] = await tx`
        select id from sillage.users where id = ${candidate.user_id} and status = 'active' for update
      `
      if (!user) return false
      const [used] = await tx`
        delete from sillage.account_recovery where user_id = ${candidate.user_id}
          and token_hash = ${hash} and expires_at > now()
        returning user_id
      `
      if (!used) return false
      await tx`update sillage.users set password_hash = ${passwordHash} where id = ${candidate.user_id}`
      await tx`delete from sillage.sessions where user_id = ${candidate.user_id}`
      return true
    })
    if (!changed) return invalid
  } catch {
    return '비밀번호를 바꾸지 못했습니다. 잠시 후 다시 시도해 주세요.'
  }
  redirect('/login?reset=1')
}
