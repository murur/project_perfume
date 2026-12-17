'use client'

import { useActionState, type ReactNode } from 'react'

export function ModerationForm({
  action,
  children,
  label,
  confirmText,
}: {
  action: (previous: string, form: FormData) => Promise<string>
  children?: ReactNode
  label: string
  confirmText?: string
}) {
  const [message, submit, pending] = useActionState(action, '')
  return (
    <form
      action={submit}
      className="grid min-w-0 gap-2"
      onSubmit={(event) => {
        if (confirmText && !window.confirm(confirmText)) event.preventDefault()
      }}
    >
      {children}
      <button
        className="button button-outline justify-self-start"
        disabled={pending}
      >
        {pending ? '처리 중…' : label}
      </button>
      {message && (
        <p className="notice" role="status">
          {message}
        </p>
      )}
    </form>
  )
}
