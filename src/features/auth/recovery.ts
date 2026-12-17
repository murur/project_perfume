import 'server-only'
import { createHash } from 'node:crypto'

export const recoveryTokenPattern = /^[A-Za-z0-9_-]{43}$/
export const recoveryHash = (value: string) =>
  createHash('sha256').update(value).digest('hex')
