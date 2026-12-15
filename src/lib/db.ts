import 'server-only'
import postgres from 'postgres'

let client: ReturnType<typeof postgres> | undefined

export function hasDatabase() {
  return Boolean(process.env.DATABASE_URL)
}

export function getSql() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL 설정이 필요합니다.')
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(
    new URL(url).hostname,
  )

  // 서버 인스턴스 안에서 PostgreSQL 연결을 재사용합니다.
  client ??= postgres(url, {
    max: local ? 8 : 1,
    prepare: false,
    ssl: local ? false : 'require',
    connect_timeout: 8,
    idle_timeout: 20,
  })
  return client
}
