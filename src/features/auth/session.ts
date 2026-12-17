import 'server-only'

import { createHash, randomBytes } from 'node:crypto'
import { cookies } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import type { TransactionSql } from 'postgres'
import { cache } from 'react'
import { getSql, hasDatabase } from '@/lib/db'
import { loginDestination } from './validation'

export type CurrentUser = {
  id: string
  email: string
  username: string
  name: string
  phone: string
  address: string
  role: 'customer' | 'admin'
}

const secure = process.env.NODE_ENV === 'production'
const cookieName = secure ? '__Host-sillage_session' : 'sillage_session'
const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure,
  path: '/',
} as const
const maxAge = 60 * 60 * 24 * 7

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

async function getCookieToken() {
  const token = (await cookies()).get(cookieName)?.value
  return token && /^[A-Za-z0-9_-]{43}$/.test(token) ? token : null
}

export async function createSession(tx: TransactionSql, userId: string) {
  const token = randomBytes(32).toString('base64url')
  const previousToken = await getCookieToken()

  // 브라우저에는 원본 토큰을 보내고, 데이터베이스에는 해시만 보관합니다.
  if (previousToken) {
    await tx`delete from sillage.sessions where token_hash = ${hashToken(previousToken)}`
  }
  await tx`delete from sillage.sessions where user_id = ${userId} and expires_at <= now()`
  await tx`
    insert into sillage.sessions (token_hash, user_id, expires_at)
    values (${hashToken(token)}, ${userId}, now() + (${maxAge}::int * interval '1 second'))
  `
  return token
}

export async function setSessionCookie(token: string) {
  const cookieStore = await cookies()
  cookieStore.set(cookieName, token, { ...cookieOptions, maxAge })
}

export async function revokeSession() {
  const token = await getCookieToken()
  if (token && hasDatabase()) {
    await getSql()`delete from sillage.sessions where token_hash = ${hashToken(token)}`
  }

  await clearSessionCookie()
}

export async function clearSessionCookie() {
  const cookieStore = await cookies()
  cookieStore.set(cookieName, '', { ...cookieOptions, maxAge: 0 })
}

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = await getCookieToken()
  if (!token || !hasDatabase()) return null

  const [user] = await getSql()<CurrentUser[]>`
    select u.id, u.email, u.username, u.name, u.phone, u.address, u.role
    from sillage.sessions as s
    join sillage.users as u on u.id = s.user_id
    where s.token_hash = ${hashToken(token)} and s.expires_at > now() and u.status = 'active'
  `
  return user ?? null
})

export async function requireUser(next?: string): Promise<CurrentUser> {
  const user = await getCurrentUser()
  if (!user) redirect(loginDestination(next))
  return user
}

export async function requireAdmin(next = '/admin'): Promise<CurrentUser> {
  const user = await requireUser(next)
  if (user.role !== 'admin') notFound()
  return user
}
