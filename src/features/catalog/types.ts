export type Product = {
  id: string
  slug: string
  name: string
  brand: string
  family_slug: string
  family_name: string
  description: string
  volume_ml: number
  price_krw: number
  stock: number
  top_notes: string[]
  middle_notes: string[]
  base_notes: string[]
  seasons: string[]
  longevity: string | null
  image_url: string | null
  source_url: string | null
}

export const families = [
  { slug: 'floral', name: '플로럴', notes: '꽃잎과 파우더' },
  { slug: 'woody', name: '우디', notes: '나무와 숲' },
  { slug: 'citrus', name: '시트러스', notes: '상큼한 과일 껍질' },
  { slug: 'amber', name: '앰버', notes: '수지와 따뜻한 스파이스' },
  { slug: 'fresh', name: '프레시', notes: '깨끗한 공기와 잎' },
] as const

export const sortOptions = [
  { value: 'latest', label: '최신순' },
  { value: 'popular', label: '인기순' },
  { value: 'price_asc', label: '낮은 가격순' },
  { value: 'price_desc', label: '높은 가격순' },
]

export function formatPrice(price: number) {
  return new Intl.NumberFormat('ko-KR').format(price) + '원'
}
