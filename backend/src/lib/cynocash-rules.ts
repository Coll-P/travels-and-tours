import type { BookableResourceType } from '../types/booking.js'

/** Cynocash is loyalty points only — never a cash refund or % money back. */
export const CYNOCASH_PER_USD = 100
export const CYNOCASH_MIN_REDEEM = 10
export const CYNOCASH_EARN_REVIEW = Number(process.env.CYNOCASH_EARN_REVIEW ?? '10')
export const CYNOCASH_EARN_FLIGHT = Number(process.env.CYNOCASH_EARN_FLIGHT ?? '20')

/** Fixed CC rewards when a booking is marked completed (not tied to spend). */
export const CYNOCASH_EARN_BY_BOOKING_TYPE: Record<BookableResourceType, number> = {
  property: Number(process.env.CYNOCASH_EARN_PROPERTY ?? '30'),
  tour: Number(process.env.CYNOCASH_EARN_TOUR ?? '25'),
  safari: Number(process.env.CYNOCASH_EARN_SAFARI ?? '40'),
  package: Number(process.env.CYNOCASH_EARN_PACKAGE ?? '35'),
}

export function earnPointsForCompletedBooking(bookingType: BookableResourceType): number {
  return CYNOCASH_EARN_BY_BOOKING_TYPE[bookingType] ?? 20
}
