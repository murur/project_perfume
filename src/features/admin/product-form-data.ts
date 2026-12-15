type ProductFormValues = {
  slug: string
  brand: string
  name: string
  family: string
  description: string
  volume: string
  price: string
  stock: string
  topNotes: string
  middleNotes: string
  baseNotes: string
  seasons: string
  longevity: string
  imageUrl: string
  sourceUrl: string
}

export type ProductFormState = {
  values: ProductFormValues
  message?: string
}

export const emptyProductForm: ProductFormValues = {
  slug: '',
  brand: '',
  name: '',
  family: '',
  description: '',
  volume: '',
  price: '',
  stock: '0',
  topNotes: '',
  middleNotes: '',
  baseNotes: '',
  seasons: '',
  longevity: '',
  imageUrl: '',
  sourceUrl: '',
}

export const intLimit = 2_147_483_647

export function readFormText(formData: FormData, name: string) {
  const value = formData.get(name)
  return typeof value === 'string' ? value.trim() : ''
}

export function parseInteger(value: string, minimum: number) {
  if (!/^\d{1,10}$/.test(value)) return null
  const number = Number(value)
  return number >= minimum && number <= intLimit ? number : null
}

export function parseProduct(formData: FormData, creating: boolean) {
  const values = { ...emptyProductForm }

  for (const field of Object.keys(values) as (keyof ProductFormValues)[]) {
    // 서버 액션 응답에 매우 긴 입력을 그대로 돌려보내지 않습니다.
    values[field] = readFormText(formData, field).slice(0, 3001)
  }

  const volume = parseInteger(values.volume, 1)
  const price = parseInteger(values.price, 1)
  const stock = creating ? parseInteger(values.stock, 0) : 0

  if (
    (creating && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(values.slug)) ||
    values.slug.length > 80
  ) {
    return {
      values,
      message: '상품 주소에는 소문자, 숫자, 하이픈을 사용해 주세요.',
    }
  }

  if (
    !values.brand ||
    values.brand.length > 100 ||
    !values.name ||
    values.name.length > 100 ||
    !values.family ||
    values.family.length > 80 ||
    volume === null ||
    price === null ||
    stock === null
  ) {
    return {
      values,
      message: '상품명, 브랜드, 향 계열, 용량, 가격과 재고를 확인해 주세요.',
    }
  }

  if (
    values.description.length > 3000 ||
    values.longevity.length > 80 ||
    [
      values.topNotes,
      values.middleNotes,
      values.baseNotes,
      values.seasons,
    ].some((list) => list.length > 300)
  ) {
    return { values, message: '설명과 향 노트의 글자 수를 확인해 주세요.' }
  }

  if (![values.imageUrl, values.sourceUrl].every(validUrl)) {
    return {
      values,
      message: '이미지와 출처 주소는 https://로 시작하는 URL을 입력해 주세요.',
    }
  }

  return {
    values,
    product: {
      ...values,
      volume,
      price,
      stock,
      topNotes: parseList(values.topNotes),
      middleNotes: parseList(values.middleNotes),
      baseNotes: parseList(values.baseNotes),
      seasons: parseList(values.seasons),
      longevity: values.longevity || null,
      imageUrl: values.imageUrl || null,
      sourceUrl: values.sourceUrl || null,
    },
  }
}

function parseList(value: string) {
  return [
    ...new Set(
      value
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean),
    ),
  ]
}

function validUrl(value: string) {
  if (!value) return true
  if (value.length > 1800) return false
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password
  } catch {
    return false
  }
}
