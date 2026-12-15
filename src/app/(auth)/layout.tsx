import type { ReactNode } from 'react'
import { Header } from '@/components/layout/header'

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main className="container py-14 sm:py-22">{children}</main>
    </>
  )
}
