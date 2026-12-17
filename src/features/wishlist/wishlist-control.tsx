import Link from 'next/link'
import { getCurrentUser } from '@/features/auth/session'
import { loginDestination } from '@/features/auth/validation'
import { saveWishlist } from './actions'
import { isWishlisted } from './queries'

type ProductRef = { productId: string; productSlug: string }

export async function WishlistControl({ productId, productSlug }: ProductRef) {
  const user = await getCurrentUser()
  if (!user) {
    return (
      <Link
        className="button-outline"
        href={loginDestination(`/perfumes/${productSlug}`)}
      >
        위시리스트 추가
      </Link>
    )
  }
  const saved = await isWishlisted(user.id, productId)
  return (
    <WishlistForm
      productId={productId}
      productSlug={productSlug}
      saved={saved}
    />
  )
}

export function WishlistForm({
  productId,
  productSlug,
  saved,
  inList = false,
}: ProductRef & { saved: boolean; inList?: boolean }) {
  return (
    <form action={saveWishlist}>
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="productSlug" value={productSlug} />
      <input type="hidden" name="operation" value={saved ? 'remove' : 'add'} />
      {inList && <input type="hidden" name="from" value="wishlist" />}
      <button className="button-outline" type="submit">
        {saved ? '위시리스트에서 삭제' : '위시리스트 추가'}
      </button>
    </form>
  )
}
