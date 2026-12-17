export type AuthFormState = {
  message?: string
  errors?: Partial<
    Record<'name' | 'email' | 'password' | 'username' | 'confirmation', string>
  >
}

export function formText(form: FormData, name: string) {
  const value = form.get(name)
  return typeof value === 'string' ? value : ''
}

export function isEmail(value: string) {
  return (
    value.length <= 254 &&
    /^[^@\s\p{Cc}]+@[^@\s\p{Cc}]+\.[^@\s\p{Cc}]+$/u.test(value)
  )
}

export function isUsername(value: string) {
  return /^[a-z0-9][a-z0-9_-]{2,39}$/.test(value)
}

export function validName(value: string) {
  return (
    value.length > 0 &&
    value.length <= 120 &&
    Array.from(value).length <= 60 &&
    !/\p{Cc}/u.test(value)
  )
}

export function validPassword(value: string, minLength = 15) {
  if (value.length > 256) return false
  const length = Array.from(value).length
  return length >= minLength && length <= 128
}

export function readCredentials(form: FormData, signingUp: boolean) {
  const email = formText(form, 'email').trim().toLowerCase()
  const username = formText(form, 'username').trim().toLowerCase()
  const password = formText(form, 'password')
  const name = formText(form, 'name').trim()
  const errors: NonNullable<AuthFormState['errors']> = {}

  if (signingUp ? !isEmail(email) : !isEmail(email) && !isUsername(email)) {
    errors.email = signingUp
      ? '이메일 주소를 확인해 주세요.'
      : '아이디 또는 이메일을 확인해 주세요.'
  }
  if (signingUp && (!isUsername(username) || username.startsWith('member-'))) {
    errors.username =
      '아이디는 영문 소문자·숫자·-·_로 3~40자입니다. member-로 시작할 수 없습니다.'
  }

  // 글자 수를 셀 때 한글과 이모지도 지원하고 비밀번호의 공백은 그대로 보존합니다.
  if (signingUp && !validPassword(password)) {
    errors.password = '비밀번호를 15~128자로 입력해 주세요.'
  } else if (!signingUp && !validPassword(password, 1)) {
    errors.password = '비밀번호를 확인해 주세요.'
  }
  if (signingUp && password !== formText(form, 'confirmation')) {
    errors.confirmation = '비밀번호 확인이 일치하지 않습니다.'
  }

  if (signingUp && !validName(name)) {
    errors.name = '이름을 1~60자로 입력해 주세요.'
  }

  return { email, username, password, name, errors }
}

export function authDestination(value: unknown, fallback = '/account') {
  if (
    typeof value !== 'string' ||
    value.length > 4096 ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    /[\\\p{Cc}]/u.test(value)
  ) {
    return fallback
  }

  const url = new URL(value, 'https://sillage.invalid')
  const localPath =
    /^\/(?:cart|checkout(?:\/complete\/[a-f0-9-]{36})?|account(?:\/(?:wishlist|reviews|orders(?:\/[a-f0-9-]{36})?))?|reviews|admin(?:\/[a-z0-9-]+)*|perfumes(?:\/[a-z0-9-]+)?)$/
  if (url.origin !== 'https://sillage.invalid' || !localPath.test(url.pathname))
    return fallback
  return `${url.pathname}${url.search}${url.hash}`
}

export function loginDestination(next: string | undefined) {
  const destination = authDestination(next, '')
  return destination
    ? `/login?${new URLSearchParams({ next: destination })}`
    : '/login'
}
