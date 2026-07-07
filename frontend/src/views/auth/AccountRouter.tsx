'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { accountDashboardPath } from '@/lib/constants'
import { LoadingState } from '@/components/content/LoadingState'

export function AccountRouter() {
  const { user, accountType, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (loading) return
    if (!user) {
      router.replace('/login')
      return
    }
    router.replace(accountDashboardPath(accountType))
  }, [loading, user, accountType, router])

  return <LoadingState />
}
