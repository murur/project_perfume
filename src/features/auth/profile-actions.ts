'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getSql } from '@/lib/db'
import { anonymizeMember } from './account-data'
import { hashPassword, verifyPassword } from './password'
import {
  clearSessionCookie,
  createSession,
  requireUser,
  setSessionCookie,
} from './session'
import { formText, validName, validPassword } from './validation'

export type ProfileFeedback = { message?: string; success?: boolean }

function validPhone(phone: string) {
  if (!phone) return true
  const digits = phone.replace(/\D/g, '')
  return (
    phone.length <= 30 &&
    /^\+?[0-9() -]+$/.test(phone) &&
    digits.length >= 7 &&
    digits.length <= 18
  )
}

export async function updateProfile(
  _: ProfileFeedback,
  form: FormData,
): Promise<ProfileFeedback> {
  const user = await requireUser('/account')
  const name = formText(form, 'name').trim()
  const phone = formText(form, 'phone').trim()
  const address = formText(form, 'address').trim()
  if (!validName(name)) return { message: '이름을 1~60자로 입력해 주세요.' }
  if (!validPhone(phone)) return { message: '전화번호 형식을 확인해 주세요.' }
  if (
    address.length > 512 ||
    Array.from(address).length > 256 ||
    /\p{Cc}/u.test(address)
  ) {
    return { message: '주소는 한 줄로 256자까지 입력할 수 있습니다.' }
  }

  try {
    const [saved] = await getSql()`
      update sillage.users set name = ${name}, phone = ${phone}, address = ${address}
      where id = ${user.id} and status = 'active' returning id
    `
    if (!saved) return { message: '회원 정보를 확인할 수 없습니다.' }
  } catch {
    return {
      message: '회원 정보를 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.',
    }
  }
  revalidatePath('/account')
  revalidatePath('/checkout')
  revalidatePath('/reviews')
  revalidatePath('/perfumes/[slug]', 'page')
  return { message: '회원 정보를 저장했습니다.', success: true }
}

async function verifiedHash(userId: string, password: string) {
  if (!validPassword(password, 1)) return null
  const [user] = await getSql()<{ password_hash: string }[]>`
    select password_hash from sillage.users where id = ${userId} and status = 'active'
  `
  return (await verifyPassword(password, user?.password_hash)) && user
    ? user.password_hash
    : null
}

export async function changePassword(
  _: ProfileFeedback,
  form: FormData,
): Promise<ProfileFeedback> {
  const user = await requireUser('/account')
  const currentPassword = formText(form, 'currentPassword')
  const password = formText(form, 'password')
  if (!validPassword(password))
    return { message: '새 비밀번호를 15~128자로 입력해 주세요.' }
  if (password !== formText(form, 'confirmation'))
    return { message: '비밀번호 확인이 일치하지 않습니다.' }

  try {
    const previous = await verifiedHash(user.id, currentPassword)
    if (!previous) return { message: '현재 비밀번호를 확인해 주세요.' }
    const passwordHash = await hashPassword(password)
    const token = await getSql().begin(async (tx) => {
      const [saved] = await tx`
        update sillage.users set password_hash = ${passwordHash}
        where id = ${user.id} and status = 'active' and password_hash = ${previous}
        returning id
      `
      if (!saved) return null
      await tx`delete from sillage.sessions where user_id = ${user.id}`
      await tx`delete from sillage.account_recovery where user_id = ${user.id}`
      return createSession(tx, user.id)
    })
    if (!token)
      return { message: '회원 정보가 바뀌었습니다. 다시 시도해 주세요.' }
    await setSessionCookie(token)
  } catch {
    return {
      message: '비밀번호를 바꾸지 못했습니다. 잠시 후 다시 시도해 주세요.',
    }
  }
  return { message: '비밀번호를 바꿨습니다.', success: true }
}

export async function withdrawAccount(
  _: ProfileFeedback,
  form: FormData,
): Promise<ProfileFeedback> {
  const user = await requireUser('/account')
  const currentPassword = formText(form, 'currentPassword')
  try {
    const previous = await verifiedHash(user.id, currentPassword)
    if (!previous) return { message: '현재 비밀번호를 확인해 주세요.' }
    const withdrawn = await getSql().begin(async (tx) => {
      const [member] = await tx`
        select id from sillage.users
        where id = ${user.id} and status = 'active' and password_hash = ${previous}
        for update
      `
      if (!member) return false
      await anonymizeMember(tx, user.id)
      return true
    })
    if (!withdrawn)
      return { message: '회원 정보가 바뀌었습니다. 다시 시도해 주세요.' }
  } catch {
    return {
      message: '탈퇴를 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.',
    }
  }

  await clearSessionCookie()
  revalidatePath('/reviews')
  revalidatePath('/perfumes/[slug]', 'page')
  revalidatePath('/admin/members')
  revalidatePath('/admin/orders')
  revalidatePath('/admin/reviews')
  redirect('/login?withdrawn=1')
}
