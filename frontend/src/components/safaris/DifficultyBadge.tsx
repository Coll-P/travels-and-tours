'use client'

import { useTranslation } from 'react-i18next'
import { difficultyLevel } from '@/lib/safaris'

interface DifficultyBadgeProps {
  difficulty: string
}

export function DifficultyBadge({ difficulty }: DifficultyBadgeProps) {
  const { t } = useTranslation()
  const level = difficultyLevel(difficulty)

  return (
    <div className="inline-flex flex-col gap-1">
      <span className="text-xs font-bold uppercase tracking-widest text-cynophel-muted">
        {t('safaris.difficulty')}
      </span>
      <div className="flex items-center gap-2">
        <div className="flex gap-1" aria-label={difficulty}>
          {[1, 2, 3].map((n) => (
            <span
              key={n}
              className={`h-2.5 w-6 rounded-full ${
                n <= level ? 'bg-cynophel-green-dark' : 'bg-cynophel-navy/10'
              }`}
            />
          ))}
        </div>
        <span className="text-sm font-semibold text-cynophel-navy">{difficulty}</span>
      </div>
    </div>
  )
}
