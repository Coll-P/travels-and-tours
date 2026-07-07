import { TravelerAccountPage } from '@/views/auth/TravelerAccountPage'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'

export default function Page() {
  return (
    <ProtectedRoute allowedType='traveler'>
      <TravelerAccountPage />
    </ProtectedRoute>
  )
}
