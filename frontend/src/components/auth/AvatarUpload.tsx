'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/context/AuthContext'

export function AvatarUpload() {
  const { t } = useTranslation()
  const { profile, uploadAvatar } = useAuth()
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const initials = (profile?.full_name || profile?.email || '?')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    setUploading(true)
    setError(null)
    const result = await uploadAvatar(file)
    setUploading(false)
    if (result.error) {
      setError(result.error)
    }
  }

  return (
    <div className="flex items-center gap-4">
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-cynophel-green/40 bg-cynophel-surface">
        {profile?.avatar_url ? (
          <Image
            src={profile.avatar_url}
            alt={profile.full_name || t('auth.avatar')}
            fill
            className="object-cover"
            unoptimized
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-lg font-bold text-cynophel-navy">
            {initials}
          </span>
        )}
      </div>
      <div>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="text-sm font-semibold text-cynophel-green-dark hover:underline disabled:opacity-60"
        >
          {uploading ? t('common.loading') : t('auth.changeAvatar')}
        </button>
        <p className="mt-1 text-xs text-cynophel-muted">{t('auth.avatarHint')}</p>
        {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : null}
      </div>
    </div>
  )
}
