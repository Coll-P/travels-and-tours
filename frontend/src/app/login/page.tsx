import { Suspense } from 'react'
import { SignInPage } from '@/views/auth/SignInPage'
import { LoadingState } from '@/components/content/LoadingState'

export default function Page() {
  return (
    <Suspense fallback={<LoadingState />}>
      <SignInPage />
    </Suspense>
  )
}
