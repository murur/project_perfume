import { families } from '@/features/catalog/types'

export type Family = (typeof families)[number]['slug']
export type ScentWeights = Partial<Record<Family, number>>
type Option = { value: string; label: string; weights: ScentWeights }
type Question = { id: string; label: string; options: readonly Option[] }

export const questions: readonly Question[] = [
  {
    id: 'first',
    label: '처음 맡았을 때 어떤 향이 반가운가요?',
    options: [
      {
        value: 'zest',
        label: '껍질을 벗긴 자몽과 베르가모트',
        weights: { citrus: 2 },
      },
      { value: 'petals', label: '막 펼쳐진 꽃잎', weights: { floral: 2 } },
      { value: 'sea', label: '바람에 섞인 바다 소금', weights: { fresh: 2 } },
    ],
  },
  {
    id: 'finish',
    label: '시간이 지나고 어떤 잔향이 남았으면 하나요?',
    options: [
      { value: 'wood', label: '따뜻하고 건조한 나무', weights: { woody: 2 } },
      {
        value: 'vanilla',
        label: '부드러운 바닐라와 수지',
        weights: { amber: 2 },
      },
      { value: 'linen', label: '깨끗하게 마른 린넨', weights: { fresh: 2 } },
    ],
  },
  {
    id: 'weather',
    label: '향수를 뿌리고 나서 걷고 싶은 날은 언제인가요?',
    options: [
      {
        value: 'sun',
        label: '햇빛이 길게 드는 맑은 날',
        weights: { citrus: 2, fresh: 1 },
      },
      {
        value: 'garden',
        label: '정원에 꽃이 핀 온화한 날',
        weights: { floral: 2, fresh: 1 },
      },
      {
        value: 'rain',
        label: '비가 갠 뒤 흙냄새가 나는 날',
        weights: { woody: 2, fresh: 1 },
      },
    ],
  },
  {
    id: 'occasion',
    label: '어떤 순간에 가장 자주 쓰고 싶나요?',
    options: [
      {
        value: 'everyday',
        label: '일상과 출근길',
        weights: { fresh: 2, woody: 1 },
      },
      {
        value: 'evening',
        label: '늦은 저녁 약속',
        weights: { amber: 2, woody: 1 },
      },
      {
        value: 'weekend',
        label: '느긋한 주말 외출',
        weights: { citrus: 2, floral: 1 },
      },
    ],
  },
  {
    id: 'mood',
    label: '어떤 인상이 지금의 나와 가깝나요?',
    options: [
      {
        value: 'bright',
        label: '밝고 생기 있는',
        weights: { citrus: 2, fresh: 1 },
      },
      {
        value: 'gentle',
        label: '차분하고 우아한',
        weights: { floral: 2, woody: 1 },
      },
      {
        value: 'warm',
        label: '포근하고 깊이 있는',
        weights: { amber: 2, woody: 1 },
      },
    ],
  },
]
