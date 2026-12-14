import type { ReactNode } from 'react'
import { Header } from '@/components/layout/header'

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main>{children}</main>
    </>
  )
}
