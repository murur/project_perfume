import 'server-only'

import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'

const keyLength = 64
const saltLength = 16
const options = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }
const version = 'scrypt-v1'

function deriveKey(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keyLength, options, (error, key) => {
      if (error) reject(error)
      else resolve(key)
    })
  })
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(saltLength)
  const key = await deriveKey(password, salt)
  return `${version}:${salt.toString('hex')}:${key.toString('hex')}`
}

export async function verifyPassword(
  password: string,
  storedHash: string | undefined,
): Promise<boolean> {
  const [storedVersion, saltHex, keyHex, extra] = storedHash?.split(':') ?? []
  const validFormat =
    storedVersion === version &&
    /^[0-9a-f]{32}$/.test(saltHex ?? '') &&
    /^[0-9a-f]{128}$/.test(keyHex ?? '') &&
    extra === undefined

  // 등록되지 않은 이메일도 같은 비용의 검사를 거쳐 응답 시간 차이를 줄입니다.
  const salt = validFormat
    ? Buffer.from(saltHex, 'hex')
    : Buffer.alloc(saltLength)
  const expected = validFormat
    ? Buffer.from(keyHex, 'hex')
    : Buffer.alloc(keyLength)
  const key = await deriveKey(password, salt)
  return timingSafeEqual(key, expected) && validFormat
}
