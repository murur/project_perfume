import { readdir, readFile } from 'node:fs/promises'
import postgres from 'postgres'
import { supabaseDatabaseUrl } from '../src/lib/database-url.mjs'

const command = process.argv[2]
const url = supabaseDatabaseUrl(process.env.DATABASE_URL)
if (!url || !['setup', 'admin'].includes(command)) {
  console.error(
    '공유 Supabase Session pooler의 DATABASE_URL을 설정한 뒤 명령을 다시 실행하세요.',
  )
  process.exitCode = 1
} else {
  const sql = postgres(url, {
    max: 1,
    prepare: false,
    ssl: 'require',
    connect_timeout: 8,
  })
  try {
    if (command === 'setup') {
      const directory = new URL('../db/migrations/', import.meta.url)
      const files = (await readdir(directory))
        .filter((name) => name.endsWith('.sql'))
        .sort()

      await sql.begin(async (tx) => {
        await tx`select pg_advisory_xact_lock(610184201)`
        await tx`create schema if not exists sillage`
        await tx`
          create table if not exists sillage.schema_migrations (
            name text primary key,
            applied_at timestamptz not null default now()
          )
        `
        for (const name of files) {
          const [applied] =
            await tx`select name from sillage.schema_migrations where name = ${name}`
          if (applied) continue
          const migration = await readFile(new URL(name, directory), 'utf8')
          await tx.unsafe(migration).simple()
          await tx`insert into sillage.schema_migrations (name) values (${name})`
        }
        const seed = await readFile(
          new URL('../db/seed.sql', import.meta.url),
          'utf8',
        )
        await tx.unsafe(seed).simple()
      })
      console.log('스키마와 초기 상품을 적용했습니다.')
    } else {
      const email = process.argv[3]?.trim().toLowerCase()
      if (!email) throw new Error('가입한 계정의 이메일을 지정하세요.')
      const [user] = await sql`
        update sillage.users set role = 'admin'
        where email = ${email} and status = 'active' returning id
      `
      if (!user) throw new Error('해당 이메일로 로그인 가능한 계정이 없습니다.')
      console.log('관리자 권한을 적용했습니다.')
    }
  } catch (error) {
    console.error(
      error instanceof Error ? error.message : 'DB 작업에 실패했습니다.',
    )
    process.exitCode = 1
  } finally {
    await sql.end({ timeout: 5 })
  }
}
