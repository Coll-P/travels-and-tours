import { Suspense } from 'react'
import { AdminLoginPage } from '@/views/admin/AdminLoginPage'
import { LoadingState } from '@/components/content/LoadingState'

export const metadata = {
  title: 'Admin Portal — Cynophel',
  robots: 'noindex, nofollow',
}

export default function Page() {
  return (
    <Suspense fallback={<LoadingState />}>
      <AdminLoginPage />
    </Suspense>
  )
}
