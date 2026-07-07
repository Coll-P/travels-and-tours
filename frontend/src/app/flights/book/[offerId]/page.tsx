import { FlightBookingPage } from '@/views/flights/FlightBookingPage'

export default async function Page({ params }: { params: Promise<{ offerId: string }> }) {
  const { offerId } = await params
  return <FlightBookingPage offerId={offerId} />
}
