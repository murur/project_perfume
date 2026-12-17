import { cookies } from 'next/headers'

const themeCookie = 'sillage-theme'

export async function getTheme() {
  return (await cookies()).get(themeCookie)?.value === 'dark' ? 'dark' : 'light'
}

async function toggleTheme() {
  'use server'

  const theme = await getTheme()
  // 화면 설정을 쿠키에 보관해 다음 페이지에서도 같은 테마를 유지합니다.
  const cookieStore = await cookies()
  cookieStore.set(themeCookie, theme === 'dark' ? 'light' : 'dark', {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 365,
  })
}

export async function ThemeToggle() {
  const dark = (await getTheme()) === 'dark'
  const label = dark ? '라이트 모드로 전환' : '다크 모드로 전환'

  return (
    <form action={toggleTheme}>
      <button
        type="submit"
        className="theme-toggle"
        aria-label={label}
        title={label}
      >
        <span aria-hidden="true">{dark ? '☀' : '☾'}</span>
      </button>
    </form>
  )
}
