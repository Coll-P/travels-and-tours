import { Suspense } from 'react'
import { BookingConfirmationPage } from '@/views/booking/BookingConfirmationPage'
import { LoadingState } from '@/components/content/LoadingState'

export default function Page() {
  return (
    <Suspense fallback={<LoadingState />}>
      <BookingConfirmationPage />
    </Suspense>
  )
}
