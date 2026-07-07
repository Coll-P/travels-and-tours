'use client'

import { usePathname } from 'next/navigation'
import { AdminGate } from '@/components/admin/AdminGate'
import { AdminShell } from '@/components/admin/AdminShell'
import { ADMIN_LOGIN_PATH } from '@/lib/auth-routes'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  if (pathname === ADMIN_LOGIN_PATH) {
    return <>{children}</>
  }

  return (
    <AdminGate>
      <AdminShell>{children}</AdminShell>
    </AdminGate>
  )
}
