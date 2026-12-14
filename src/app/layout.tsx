import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'SILLAGE', template: '%s | SILLAGE' },
  description: '향을 발견하고 나만의 취향을 찾아가는 향수 편집숍',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}
