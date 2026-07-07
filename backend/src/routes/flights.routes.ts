import { Router } from 'express'
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js'
import { isDuffelConfigured } from '../lib/duffel.js'
import {
  bookFlight,
  getFlightOffer,
  getFlightTicketHtml,
  searchFlights,
} from '../services/flights/duffel-flight.service.js'
import type { FlightBookInput, FlightSearchInput } from '../types/flight.js'

export const flightsRouter = Router()

flightsRouter.get('/status', (_req, res) => {
  res.json({ ok: true, configured: isDuffelConfigured() })
})

flightsRouter.post('/search', async (req, res) => {
  try {
    if (!isDuffelConfigured()) {
      return res.status(503).json({ ok: false, error: 'Flight search is not configured on the server' })
    }

    const body = req.body as Partial<FlightSearchInput>
    if (!body.origin || !body.destination || !body.departureDate || !body.passengers?.length) {
      return res.status(400).json({ ok: false, error: 'origin, destination, departureDate and passengers are required' })
    }

    const result = await searchFlights({
      origin: body.origin,
      destination: body.destination,
      departureDate: body.departureDate,
      returnDate: body.returnDate,
      passengers: body.passengers,
      cabinClass: body.cabinClass,
    })

    return res.json({ ok: true, ...result })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Flight search failed'
    return res.status(400).json({ ok: false, error: message })
  }
})

flightsRouter.get('/offers/:offerId', async (req, res) => {
  try {
    if (!isDuffelConfigured()) {
      return res.status(503).json({ ok: false, error: 'Flight search is not configured on the server' })
    }

    const offer = await getFlightOffer(String(req.params.offerId))
    return res.json({ ok: true, offer })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not load offer'
    return res.status(400).json({ ok: false, error: message })
  }
})

flightsRouter.post('/book', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.userId) return res.status(401).json({ ok: false, error: 'Authentication required' })
    if (!isDuffelConfigured()) {
      return res.status(503).json({ ok: false, error: 'Flight booking is not configured on the server' })
    }

    const body = req.body as Partial<FlightBookInput>
    if (!body.offerId || !body.passengers?.length) {
      return res.status(400).json({ ok: false, error: 'offerId and passengers are required' })
    }

    const result = await bookFlight(req.userId, {
      offerId: body.offerId,
      passengers: body.passengers,
      serviceIds: body.serviceIds,
      redeemPoints: body.redeemPoints,
    })

    return res.json({ ok: true, booking: result })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Flight booking failed'
    return res.status(400).json({ ok: false, error: message })
  }
})

flightsRouter.get('/ticket/:bookingId', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.userId) return res.status(401).json({ error: 'Authentication required' })
    const html = await getFlightTicketHtml(String(req.params.bookingId), req.userId)
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    return res.send(html)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Ticket not found'
    return res.status(404).json({ ok: false, error: message })
  }
})
