import { FlightConfirmationPage } from '@/views/flights/FlightConfirmationPage'

export default async function Page({ params }: { params: Promise<{ bookingId: string }> }) {
  const { bookingId } = await params
  return <FlightConfirmationPage bookingId={bookingId} />
}
