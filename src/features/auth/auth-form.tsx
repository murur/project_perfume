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
            <span className="text-[#862e29]" id="name-error" role="alert">
              {state.errors.name}
            </span>
          )}
        </label>
      )}
      <label className="field">
        이메일
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          maxLength={254}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={!!state.errors?.email}
          aria-describedby={state.errors?.email ? 'email-error' : undefined}
        />
        {state.errors?.email && (
          <span className="text-[#862e29]" id="email-error" role="alert">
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
          <span className="text-[#862e29]" id="password-error" role="alert">
            {state.errors.password}
          </span>
        ) : signingUp ? (
          <span className="font-normal text-[#62544c]" id="password-hint">
            15~128자로 입력해 주세요.
          </span>
        ) : null}
      </label>
      {state.message && (
        <p className="notice text-sm text-[#862e29]" role="alert">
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
