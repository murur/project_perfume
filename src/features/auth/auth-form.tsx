'use client'

import { useActionState, useState } from 'react'
import { signIn, signUp } from './actions'
import type { AuthFormState } from './validation'

const initialState: AuthFormState = {}

export function AuthForm({
  mode,
  destination,
}: {
  mode: 'login' | 'signup'
  destination: string
}) {
  const signingUp = mode === 'signup'
  const [state, formAction, pending] = useActionState(
    signingUp ? signUp : signIn,
    initialState,
  )
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')

  return (
    <form action={formAction} className="grid gap-5" aria-busy={pending}>
      <input name="next" type="hidden" value={destination} />
      {signingUp && (
        <label className="field">
          이름
          <input
            name="name"
            autoComplete="name"
            required
            maxLength={120}
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={!!state.errors?.name}
            aria-describedby={state.errors?.name ? 'name-error' : undefined}
          />
          {state.errors?.name && (
            <span className="text-[var(--danger)]" id="name-error" role="alert">
              {state.errors.name}
            </span>
          )}
        </label>
      )}
      {signingUp && (
        <label className="field">
          아이디
          <input
            name="username"
            autoComplete="username"
            required
            minLength={3}
            maxLength={40}
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            aria-invalid={!!state.errors?.username}
          />
          {state.errors?.username && (
            <span className="text-[var(--danger)]" role="alert">
              {state.errors.username}
            </span>
          )}
        </label>
      )}
      <label className="field">
        {signingUp ? '이메일' : '아이디 또는 이메일'}
        <input
          name="email"
          type={signingUp ? 'email' : 'text'}
          autoComplete={signingUp ? 'email' : 'username'}
          required
          maxLength={254}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={!!state.errors?.email}
          aria-describedby={state.errors?.email ? 'email-error' : undefined}
        />
        {state.errors?.email && (
          <span className="text-[var(--danger)]" id="email-error" role="alert">
            {state.errors.email}
          </span>
        )}
      </label>
      <label className="field">
        비밀번호
        <input
          name="password"
          type="password"
          autoComplete={signingUp ? 'new-password' : 'current-password'}
          required
          maxLength={256}
          aria-invalid={!!state.errors?.password}
          aria-describedby={
            state.errors?.password
              ? 'password-error'
              : signingUp
                ? 'password-hint'
                : undefined
          }
        />
        {state.errors?.password ? (
          <span
            className="text-[var(--danger)]"
            id="password-error"
            role="alert"
          >
            {state.errors.password}
          </span>
        ) : signingUp ? (
          <span className="font-normal text-[var(--muted)]" id="password-hint">
            15~128자로 입력해 주세요.
          </span>
        ) : null}
      </label>
      {signingUp && (
        <label className="field">
          비밀번호 확인
          <input
            name="confirmation"
            type="password"
            autoComplete="new-password"
            required
            maxLength={256}
            aria-invalid={!!state.errors?.confirmation}
            aria-describedby={
              state.errors?.confirmation ? 'confirmation-error' : undefined
            }
          />
          {state.errors?.confirmation && (
            <span
              className="text-[var(--danger)]"
              id="confirmation-error"
              role="alert"
            >
              {state.errors.confirmation}
            </span>
          )}
        </label>
      )}
      {state.message && (
        <p className="notice text-sm" role="alert">
          {state.message}
        </p>
      )}
      <button
        type="submit"
        className="button mt-2 w-full disabled:opacity-60"
        disabled={pending}
      >
        {pending ? '처리 중…' : signingUp ? '가입하기' : '로그인'}
      </button>
    </form>
  )
}
