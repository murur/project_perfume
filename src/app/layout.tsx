import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { getTheme } from '@/components/layout/theme-toggle'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'SILLAGE', template: '%s | SILLAGE' },
  description: '향을 발견하고 나만의 취향을 찾아가는 향수 편집숍',
}

export default async function RootLayout({
  children,
}: {
  children: ReactNode
}) {
  const theme = await getTheme()
  return (
    <html lang="ko" data-theme={theme}>
      <body>{children}</body>
    </html>
  )
}
