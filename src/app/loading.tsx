export default function Loading() {
  return (
    <div className="container page-section" role="status">
      <p className="notice">화면을 불러오는 중입니다.</p>
      <div className="product-grid my-6" aria-hidden="true">
        {[1, 2, 3].map((card) => (
          <div
            key={card}
            className="aspect-square rounded-[var(--radius-md)] bg-[var(--panel)] motion-safe:animate-pulse"
          />
        ))}
      </div>
    </div>
  )
}
