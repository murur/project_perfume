'use client'

import Image from 'next/image'
import { useState } from 'react'

const familyPositions: Record<string, string> = {
  floral: '0% 0%',
  woody: '50% 0%',
  citrus: '100% 0%',
  amber: '0% 100%',
  fresh: '50% 100%',
}

export function ProductPhoto({
  family,
  src,
  alt,
  eager = false,
}: {
  family: string
  src?: string | null
  alt: string
  eager?: boolean
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const safeSrc =
    src &&
    /^(?:\/(?!\/)[a-zA-Z0-9/_-]+\.(?:webp|jpe?g|png|avif)|https:\/\/[^\s]+)$/i.test(
      src,
    )
      ? src
      : null

  return (
    <div
      className="product-photo"
      style={{ backgroundPosition: familyPositions[family] ?? '100% 100%' }}
      role={safeSrc && failedSrc !== safeSrc ? undefined : 'img'}
      aria-label={safeSrc && failedSrc !== safeSrc ? undefined : alt}
    >
      {safeSrc && failedSrc !== safeSrc && (
        <Image
          src={safeSrc}
          alt={alt}
          fill
          unoptimized
          loading={eager ? 'eager' : 'lazy'}
          onError={() => setFailedSrc(safeSrc)}
        />
      )}
    </div>
  )
}
