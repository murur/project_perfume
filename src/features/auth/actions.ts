'use server'

import { createHash } from 'node:crypto'
import { redirect } from 'next/navigation'
import { getSql } from '@/lib/db'
import { hashPassword, verifyPassword } from './password'
import { createSession, revokeSession, setSessionCookie } from './session'
import {
  authDestination,
  readCredentials,
  type AuthFormState,
} from './validation'

const invalidCredentials = '아이디·이메일 또는 비밀번호를 확인해 주세요.'
const serviceError = '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.'
const loginAttemptLimit = 5

export async function signIn(
  _: AuthFormState,
  form: FormData,
): Promise<AuthFormState> {
  const { email, password, errors } = readCredentials(form, false)
  if (Object.keys(errors).length > 0) return { errors }

  let admin = false
  try {
    const sql = getSql()
    const emailHash = createHash('sha256').update(email).digest('hex')

    // 같은 이메일의 동시 요청도 SQL 한 문장으로 횟수를 먼저 확보합니다.
    const [attempt] = await sql<{ attempt_count: number }[]>`
      insert into sillage.login_attempts as attempts (email_hash, attempt_count)
      values (${emailHash}, 1)
      on conflict (email_hash) do update set
        attempt_count = case
          when attempts.window_started_at <= now() - interval '15 minutes' then 1
          else attempts.attempt_count + 1
        end,
        window_started_at = case
          when attempts.window_started_at <= now() - interval '15 minutes' then now()
          else attempts.window_started_at
        end
      where attempts.window_started_at <= now() - interval '15 minutes'
         or attempts.attempt_count < ${loginAttemptLimit}
      returning attempt_count
    `
    if (!attempt)
      return { message: '로그인 시도가 많습니다. 15분 후 다시 시도해 주세요.' }

    const [user] = await sql<{ id: string; password_hash: string }[]>`
      select id, password_hash from sillage.users
      where status = 'active' and (
        email = ${email} or username = ${email}
      )
    `
    const verified = await verifyPassword(password, user?.password_hash)
    if (!user || !verified) return { message: invalidCredentials }

    const token = await sql.begin(async (tx) => {
      const [active] = await tx<{ role: string }[]>`
        select role from sillage.users where id = ${user.id}
          and status = 'active' and password_hash = ${user.password_hash} for update
      `
      if (!active) return null
      admin = active.role === 'admin'
      await tx`delete from sillage.login_attempts where email_hash = ${emailHash}`
      return createSession(tx, user.id)
    })
    if (!token) return { message: invalidCredentials }
    await setSessionCookie(token)
  } catch {
    return { message: serviceError }
  }

  redirect(authDestination(form.get('next'), admin ? '/admin' : '/account'))
}

export async function signUp(
  _: AuthFormState,
  form: FormData,
): Promise<AuthFormState> {
  const { email, username, password, name, errors } = readCredentials(
    form,
    true,
  )
  if (Object.keys(errors).length > 0) return { errors }

  try {
    const sql = getSql()
    const passwordHash = await hashPassword(password)
    const token = await sql.begin(async (tx) => {
      // 가입 폼에서 역할을 받지 않고 데이터베이스의 기본 역할을 사용합니다.
      const [user] = await tx<{ id: string }[]>`
        insert into sillage.users (email, username, name, password_hash)
        values (${email}, ${username}, ${name}, ${passwordHash})
        on conflict do nothing
        returning id
      `
      return user ? createSession(tx, user.id) : null
    })
    if (!token) {
      const [taken] = await sql<{ email: boolean; username: boolean }[]>`
        select exists (select 1 from sillage.users where email = ${email}) as email,
               exists (select 1 from sillage.users where username = ${username}) as username
      `
      if (taken.email || taken.username)
        return {
          errors: {
            ...(taken.email && { email: '이미 가입된 이메일입니다.' }),
            ...(taken.username && { username: '이미 사용 중인 아이디입니다.' }),
          },
        }
      return { message: serviceError }
    }
    await setSessionCookie(token)
  } catch {
    return { message: serviceError }
  }

  redirect(authDestination(form.get('next')))
}

export async function signOut() {
  await revokeSession()
  redirect('/')
}
