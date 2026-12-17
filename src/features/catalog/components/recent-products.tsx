'use client'

import Link from 'next/link'
import { useEffect, useSyncExternalStore } from 'react'

const storageKey = 'sillage-recent-products'
const updateEvent = 'sillage-recent-products-updated'
type RecentProduct = { slug: string; name: string }

function getSnapshot() {
  try {
    return window.localStorage.getItem(storageKey) ?? ''
  } catch {
    return ''
  }
}

function subscribe(callback: () => void) {
  window.addEventListener('storage', callback)
  window.addEventListener(updateEvent, callback)
  return () => {
    window.removeEventListener('storage', callback)
    window.removeEventListener(updateEvent, callback)
  }
}

function readProducts(value: string): RecentProduct[] {
  try {
    const parsed: unknown = JSON.parse(value)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter(
        (entry): entry is RecentProduct =>
          Boolean(entry) &&
          typeof entry.slug === 'string' &&
          /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug) &&
          typeof entry.name === 'string',
      )
      .slice(0, 5)
  } catch {
    return []
  }
}

export function RecentProducts({ slug, name }: Partial<RecentProduct>) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => '')
  const recent = readProducts(snapshot).filter((entry) => entry.slug !== slug)

  useEffect(() => {
    if (!slug || !name) return
    try {
      const items = readProducts(getSnapshot()).filter(
        (entry) => entry.slug !== slug,
      )
      window.localStorage.setItem(
        storageKey,
        JSON.stringify([{ slug, name }, ...items].slice(0, 5)),
      )
      window.dispatchEvent(new Event(updateEvent))
    } catch {
      // 저장을 제한한 브라우저에서는 현재 상품 탐색을 계속합니다.
    }
  }, [slug, name])

  if (!recent.length) return null
  return (
    <section className="form-panel mt-12" aria-labelledby="recent-products">
      <h2 className="section-small-title" id="recent-products">
        최근 본 향수
      </h2>
      <ul className="flex flex-wrap gap-x-5 gap-y-2">
        {recent.map((entry) => (
          <li key={entry.slug}>
            <Link className="text-link" href={`/perfumes/${entry.slug}`}>
              {entry.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
