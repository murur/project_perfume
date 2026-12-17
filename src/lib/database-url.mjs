/** @param {string | undefined} value */
export function supabaseDatabaseUrl(value) {
  if (!value) return null
  try {
    const url = new URL(value)
    const isPostgres = ['postgres:', 'postgresql:'].includes(url.protocol)
    const isSupabase =
      url.hostname.endsWith('.pooler.supabase.com') ||
      /^db\.[a-z0-9]+\.supabase\.co$/.test(url.hostname)
    const usesSessionPort = !url.port || url.port === '5432'
    return isPostgres &&
      isSupabase &&
      usesSessionPort &&
      url.username &&
      url.password
      ? value
      : null
  } catch {
    return null
  }
}
