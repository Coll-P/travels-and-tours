import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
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
  const location = useLocation()

  if (!isConfigured) {
    return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />
  }

  if (loading) return <LoadingState />

  if (!user) {
    return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />
  }

  if (allowedType && accountType !== allowedType) {
    return <Navigate to={accountDashboardPath(accountType)} replace />
  }

  return children
}
