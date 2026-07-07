'use client'

import { useEffect, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { LoadingState } from '@/components/content/LoadingState'
import { accountDashboardPath, type AccountType } from '@/lib/constants'

export function ProtectedRoute({
  children,
  allowedType,
}: {
  children: ReactNode
  allowedType?: AccountType
}) {
  const { user, accountType, loading, isConfigured } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (loading) return
    if (!isConfigured || !user) {
      router.replace('/login')
      return
    }
    if (allowedType && accountType !== allowedType) {
      router.replace(accountDashboardPath(accountType))
    }
  }, [loading, isConfigured, user, accountType, allowedType, router])

  if (!isConfigured || loading) {
    return loading ? <LoadingState /> : null
  }

  if (!user) return <LoadingState />

  if (allowedType && accountType !== allowedType) {
    return <LoadingState />
  }

  return children
}
