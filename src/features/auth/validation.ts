export type AuthFormState = {
  message?: string
  errors?: Partial<Record<'name' | 'email' | 'password', string>>
}

function formText(form: FormData, name: string) {
  const value = form.get(name)
  return typeof value === 'string' ? value : ''
}

export function readCredentials(form: FormData, signingUp: boolean) {
  const email = formText(form, 'email').trim().toLowerCase()
  const password = formText(form, 'password')
  const name = formText(form, 'name').trim()
  const errors: NonNullable<AuthFormState['errors']> = {}

  if (
    email.length > 254 ||
    !/^[^@\s\p{Cc}]+@[^@\s\p{Cc}]+\.[^@\s\p{Cc}]+$/u.test(email)
  ) {
    errors.email = '이메일 주소를 확인해 주세요.'
  }

  // 글자 수를 셀 때 한글과 이모지도 지원하고 비밀번호의 공백은 그대로 보존합니다.
  const passwordLength =
    password.length > 256 ? 129 : Array.from(password).length
  if (signingUp && (passwordLength < 15 || passwordLength > 128)) {
    errors.password = '비밀번호를 15~128자로 입력해 주세요.'
  } else if (!signingUp && (passwordLength === 0 || passwordLength > 128)) {
    errors.password = '비밀번호를 확인해 주세요.'
  }

  if (
    signingUp &&
    (!name ||
      name.length > 120 ||
      Array.from(name).length > 60 ||
      /\p{Cc}/u.test(name))
  ) {
    errors.name = '이름을 1~60자로 입력해 주세요.'
  }

  return { email, password, name, errors }
}

export function authDestination(value: unknown) {
  if (
    typeof value === 'string' &&
    value.length <= 160 &&
    /^\/reviews(?:\?product=[a-z0-9]+(?:-[a-z0-9]+)*)?$/.test(value)
  ) {
    return value
  }
  return '/account'
}
