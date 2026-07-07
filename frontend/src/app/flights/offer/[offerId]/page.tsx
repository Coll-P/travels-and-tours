import { FlightOfferPage } from '@/views/flights/FlightOfferPage'

export default async function Page({ params }: { params: Promise<{ offerId: string }> }) {
  const { offerId } = await params
  return <FlightOfferPage offerId={offerId} />
}
