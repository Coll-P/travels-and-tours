import { getSupabaseAdmin } from '../lib/supabase.js'
import { isCynocashEligibleRole } from '../lib/cynocash.js'
import {
  CYNOCASH_EARN_REVIEW,
  CYNOCASH_MIN_REDEEM,
  CYNOCASH_PER_USD,
  earnPointsForCompletedBooking,
} from '../lib/cynocash-rules.js'
import type { BookableResourceType } from '../types/booking.js'

export { CYNOCASH_EARN_REVIEW, CYNOCASH_MIN_REDEEM, CYNOCASH_PER_USD } from '../lib/cynocash-rules.js'

export function pointsToUsd(points: number): number {
  return Math.round((points / CYNOCASH_PER_USD) * 100) / 100
}

export function usdToPoints(usd: number): number {
  return Math.floor(usd * CYNOCASH_PER_USD)
}

export interface RedeemCalculation {
  points: number
  discountUsd: number
  payableUsd: number
}

export function calculateRedeem(
  redeemPoints: number,
  balance: number,
  totalUsd: number,
): RedeemCalculation {
  const points = Math.floor(redeemPoints)
  if (points < CYNOCASH_MIN_REDEEM) {
    throw new Error(`Minimum ${CYNOCASH_MIN_REDEEM} Cynocash required to redeem`)
  }
  if (points > balance) {
    throw new Error('Insufficient Cynocash balance')
  }

  const discountUsd = Math.min(pointsToUsd(points), totalUsd)
  const actualPoints = Math.min(points, Math.round(discountUsd * CYNOCASH_PER_USD))
  const payableUsd = Math.round((totalUsd - discountUsd) * 100) / 100

  return { points: actualPoints, discountUsd, payableUsd }
}

export async function getUserCynocashBalance(userId: string): Promise<number> {
  const supabase = getSupabaseAdmin()
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', userId)
    .maybeSingle()

  if (profileError) throw profileError
  if (!isCynocashEligibleRole(profile?.role)) return 0

  const { data, error } = await supabase.from('cynocash_ledger').select('points').eq('user_id', userId)
  if (error) throw error
  return (data ?? []).reduce((sum: number, row: { points: number }) => sum + Number(row.points), 0)
}

async function assertEligible(userId: string) {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.from('profiles').select('role').eq('id', userId).maybeSingle()
  if (error) throw error
  if (!isCynocashEligibleRole(data?.role)) {
    throw new Error('Cynocash is not available for admin accounts')
  }
}

async function hasLedgerEntry(bookingId: string, reason: string): Promise<boolean> {
  const supabase = getSupabaseAdmin()
  const { count, error } = await supabase
    .from('cynocash_ledger')
    .select('id', { count: 'exact', head: true })
    .eq('booking_id', bookingId)
    .eq('reason', reason)

  if (error) throw error
  return (count ?? 0) > 0
}

export async function debitRedeemForBooking(
  userId: string,
  bookingId: string,
  points: number,
): Promise<void> {
  if (points <= 0) return
  await assertEligible(userId)

  if (await hasLedgerEntry(bookingId, 'redeem_checkout')) {
    return
  }

  const balance = await getUserCynocashBalance(userId)
  if (points > balance) throw new Error('Insufficient Cynocash balance')

  const supabase = getSupabaseAdmin()
  const { error } = await supabase.from('cynocash_ledger').insert({
    user_id: userId,
    points: -points,
    reason: 'redeem_checkout',
    booking_id: bookingId,
  })

  if (error) throw error
}

export async function earnOnBookingComplete(bookingId: string): Promise<number> {
  const supabase = getSupabaseAdmin()
  const { data: booking, error } = await supabase
    .from('bookings')
    .select('id, user_id, status, booking_type, cynocash_earned_points')
    .eq('id', bookingId)
    .maybeSingle()

  if (error) throw error
  if (!booking || booking.status !== 'completed') return 0
  if (Number(booking.cynocash_earned_points) > 0) return Number(booking.cynocash_earned_points)
  if (await hasLedgerEntry(bookingId, 'earn_booking_complete')) return 0

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', booking.user_id)
    .maybeSingle()

  if (profileError) throw profileError
  if (!isCynocashEligibleRole(profile?.role)) return 0

  const earnPoints = earnPointsForCompletedBooking(booking.booking_type as BookableResourceType)

  const { error: insertError } = await supabase.from('cynocash_ledger').insert({
    user_id: booking.user_id,
    points: earnPoints,
    reason: 'earn_booking_complete',
    booking_id: bookingId,
  })

  if (insertError) throw insertError

  await supabase
    .from('bookings')
    .update({ cynocash_earned_points: earnPoints })
    .eq('id', bookingId)

  return earnPoints
}

export async function earnOnReview(
  userId: string,
  reviewId: string,
  bookingId?: string | null,
): Promise<number> {
  await assertEligible(userId)

  const supabase = getSupabaseAdmin()
  const { count, error: dupError } = await supabase
    .from('cynocash_ledger')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('reason', `earn_review:${reviewId}`)

  if (dupError) throw dupError
  if ((count ?? 0) > 0) return 0

  const earnPoints = CYNOCASH_EARN_REVIEW

  const { error } = await supabase.from('cynocash_ledger').insert({
    user_id: userId,
    points: earnPoints,
    reason: `earn_review:${reviewId}`,
    booking_id: bookingId ?? null,
  })

  if (error) throw error
  return earnPoints
}
