'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { LoadingState } from '@/components/content/LoadingState'
import {
  getAuthenticatorAssuranceLevel,
  isStaffProfile,
} from '@/lib/admin-auth'
import { ADMIN_LOGIN_PATH, adminLoginPathWithRedirect } from '@/lib/auth-routes'
import type { AdminRole } from '@/lib/admin-roles'
import { isAdminStaff } from '@/lib/admin-roles'

interface AdminGateProps {
  children: ReactNode
  redirectPath?: string
}

export function AdminGate({ children, redirectPath }: AdminGateProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, profile, loading } = useAuth()
  const [mfaReady, setMfaReady] = useState<boolean | null>(null)
  const gateRedirect = redirectPath ?? pathname ?? '/admin'

  useEffect(() => {
    if (loading) return

    if (!user) {
      router.replace(adminLoginPathWithRedirect(gateRedirect))
      return
    }

    if (!isAdminStaff(profile)) {
      setMfaReady(false)
      return
    }

    void getAuthenticatorAssuranceLevel()
      .then((aal) => {
        if (aal.currentLevel !== 'aal2') {
          router.replace(adminLoginPathWithRedirect(gateRedirect))
          return
        }
        setMfaReady(true)
      })
      .catch(() => {
        router.replace(adminLoginPathWithRedirect(gateRedirect))
      })
  }, [user, profile, loading, router, gateRedirect])

  if (loading || mfaReady === null) return <LoadingState />

  if (!user || !isAdminStaff(profile)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
        <div className="max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-lg font-semibold text-slate-900">Access denied</h1>
          <p className="mt-2 text-sm text-slate-600">
            This portal is for authorised Cynophel staff only.
          </p>
          <Link
            href={ADMIN_LOGIN_PATH}
            className="mt-5 inline-block rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white"
          >
            Admin login
          </Link>
        </div>
      </div>
    )
  }

  return <>{children}</>
}

export function useAdminRole(): AdminRole | null {
  const { profile } = useAuth()
  if (!isStaffProfile(profile)) return null
  return (profile?.admin_role as AdminRole) ?? null
}
