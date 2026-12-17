'use client'

import type { ReactNode } from 'react'
import { useFormStatus } from 'react-dom'

export function PendingButton({
  children,
  className,
  label,
  confirm,
}: {
  children: ReactNode
  className: string
  label?: string
  confirm?: string
}) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      className={className}
      aria-label={label}
      disabled={pending}
      onClick={(event) => {
        if (confirm && !window.confirm(confirm)) event.preventDefault()
      }}
    >
      {pending ? '처리 중…' : children}
    </button>
  )
}
