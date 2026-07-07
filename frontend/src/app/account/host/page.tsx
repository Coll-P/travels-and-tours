import { HostAccountPage } from '@/views/auth/HostAccountPage'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'

export default function Page() {
  return (
    <ProtectedRoute allowedType='host'>
      <HostAccountPage />
    </ProtectedRoute>
  )
}
