import { Navigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { accountDashboardPath } from '@/lib/constants'
import { LoadingState } from '@/components/content/LoadingState'

export function AccountRouter() {
  const { user, accountType, loading } = useAuth()

  if (loading) return <LoadingState />

  if (!user) return <Navigate to="/sign-in" replace />

  return <Navigate to={accountDashboardPath(accountType)} replace />
}
