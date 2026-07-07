import { Suspense } from 'react'
import { FlightSearchResultsPage } from '@/views/flights/FlightSearchResultsPage'
import { LoadingState } from '@/components/content/LoadingState'

export default function Page() {
  return (
    <Suspense fallback={<LoadingState />}>
      <FlightSearchResultsPage />
    </Suspense>
  )
}
