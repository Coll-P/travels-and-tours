'use client'

export function StarRating({
  rating,
  count,
  size = 'sm',
}: {
  rating: number
  count?: number
  size?: 'sm' | 'md'
}) {
  const starSize = size === 'md' ? 'text-lg' : 'text-sm'
  const rounded = Math.round(rating * 2) / 2

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <div className={`flex ${starSize} text-amber-400`} aria-label={`${rating.toFixed(1)} out of 5 stars`}>
        {Array.from({ length: 5 }, (_, i) => {
          const filled = rounded >= i + 1
          const half = !filled && rounded >= i + 0.5
          return (
            <span key={i} className={filled || half ? 'text-amber-400' : 'text-cynophel-sand'}>
              {half ? '★' : filled ? '★' : '☆'}
            </span>
          )
        })}
      </div>
      <span className="text-sm font-semibold text-cynophel-navy">{rating.toFixed(1)}</span>
      {count != null ? (
        <span className="text-xs text-cynophel-muted">({count})</span>
      ) : null}
    </div>
  )
}
