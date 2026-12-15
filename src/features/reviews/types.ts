export type Review = {
  id: string
  productSlug: string
  productName: string
  productBrand: string
  authorLabel: string
  rating: number
  body: string
  createdAt: Date
}

export type OwnReview = Pick<Review, 'rating' | 'body'>

export type ReviewProduct = {
  slug: string
  name: string
  brand: string
}

export type ReviewFormState = { message?: string }
