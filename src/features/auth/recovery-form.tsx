'use client'

import { useActionState } from 'react'
import { resetPassword } from './recovery-actions'

export function ResetPasswordForm({ token }: { token: string }) {
  const [message, action, pending] = useActionState(resetPassword, '')
  return (
    <form action={action} className="grid gap-5">
      <input type="hidden" name="token" value={token} />
      <label className="field">
        새 비밀번호 (15~128자)
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          required
          maxLength={256}
        />
      </label>
      <label className="field">
        새 비밀번호 확인
        <input
          name="confirmation"
          type="password"
          autoComplete="new-password"
          required
          maxLength={256}
        />
      </label>
      {message && (
        <p className="notice" role="alert">
          {message}
        </p>
      )}
      <button className="button" disabled={pending}>
        {pending ? '저장 중…' : '비밀번호 변경'}
      </button>
    </form>
  )
}
