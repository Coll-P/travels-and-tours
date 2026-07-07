'use client'

import { useTranslation } from 'react-i18next'
import { useTrip, type TripItem } from '@/hooks/useTrip'

interface AddToTripButtonProps {
  item: Omit<TripItem, 'addedAt'>
  className?: string
}

export function AddToTripButton({ item, className = '' }: AddToTripButtonProps) {
  const { t } = useTranslation()
  const { has, toggle } = useTrip()
  const added = has(item.id)

  return (
    <button
      type="button"
      onClick={() => toggle(item)}
      aria-pressed={added}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-bold transition ${
        added
          ? 'border-cynophel-green bg-cynophel-green/15 text-cynophel-green-dark'
          : 'border-cynophel-navy/15 bg-white text-cynophel-navy hover:border-cynophel-green hover:text-cynophel-green-dark'
      } ${className}`}
    >
      <span aria-hidden>{added ? '✓' : '+'}</span>
      {added ? t('trip.added') : t('trip.add')}
    </button>
  )
}
