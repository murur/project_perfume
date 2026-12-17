import 'server-only'
import postgres from 'postgres'
import { supabaseDatabaseUrl } from './database-url.mjs'

let client: ReturnType<typeof postgres> | undefined

export function hasDatabase() {
  return Boolean(supabaseDatabaseUrl(process.env.DATABASE_URL))
}

export function getSql() {
  const url = supabaseDatabaseUrl(process.env.DATABASE_URL)
  if (!url) throw new Error('공유 Supabase DATABASE_URL 설정이 필요합니다.')

  // 개발과 배포에서 같은 프로젝트의 세션 풀러를 사용합니다.
  client ??= postgres(url, {
    max: 1,
    prepare: false,
    ssl: 'require',
    connect_timeout: 8,
    idle_timeout: 20,
  })
  return client
}
