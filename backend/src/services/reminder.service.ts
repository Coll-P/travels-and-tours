import { getSupabaseAdmin } from '../lib/supabase.js'
import {
  notifyAdminNewBooking,
  notifyBookingConfirmedRich,
  notifyBookingReminder48h,
  notifyBookingReminderDayOf,
  notifyReviewRequest,
} from './notification.service.js'

const TZ_OFFSET_HOURS = 3

function dateOnly(value: string | Date): string {
  return String(value).slice(0, 10)
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

function eatHour(): number {
  const now = new Date()
  return (now.getUTCHours() + TZ_OFFSET_HOURS + 24) % 24
}

function eatDateString(): string {
  const now = new Date()
  const shifted = new Date(now.getTime() + TZ_OFFSET_HOURS * 60 * 60 * 1000)
  return shifted.toISOString().slice(0, 10)
}

async function alreadySent(
  bookingId: string,
  notificationType: string,
  channel: string,
): Promise<boolean> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('booking_notification_log')
    .select('id')
    .eq('booking_id', bookingId)
    .eq('notification_type', notificationType)
    .eq('channel', channel)
    .maybeSingle()

  if (error) throw error
  return Boolean(data)
}

async function logSent(bookingId: string, notificationType: string, channel: string): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase.from('booking_notification_log').insert({
    booking_id: bookingId,
    notification_type: notificationType,
    channel,
  })
  if (error && error.code !== '23505') throw error
}

export interface BookingRow {
  id: string
  booking_number: string
  booking_type: string
  reference_id: string
  start_date: string
  end_date: string | null
  contact_email: string
  contact_phone: string | null
  contact_name: string
  metadata: Record<string, unknown> | null
  status: string
}

async function loadResourceContext(booking: BookingRow): Promise<{
  name: string
  location: string
  meetingPoint?: string
  whatToBring?: string
  guidePhone?: string
}> {
  const supabase = getSupabaseAdmin()
  const meta = booking.metadata ?? {}
  const fallbackName = String(meta.resource_name ?? 'your trip')
  const fallbackLocation = String(meta.location ?? 'Tanzania')

  if (booking.booking_type === 'property') {
    const { data } = await supabase
      .from('properties')
      .select('name, location, city')
      .eq('id', booking.reference_id)
      .maybeSingle()
    return {
      name: data?.name ?? fallbackName,
      location: data ? `${data.location}, ${data.city}` : fallbackLocation,
      whatToBring: 'ID, booking confirmation, and personal essentials.',
    }
  }

  if (booking.booking_type === 'tour') {
    const { data } = await supabase
      .from('tours')
      .select('title, meeting_point, location')
      .eq('id', booking.reference_id)
      .maybeSingle()
    return {
      name: data?.title ?? fallbackName,
      location: data?.location ?? fallbackLocation,
      meetingPoint: data?.meeting_point ?? undefined,
      whatToBring: 'Comfortable shoes, sun protection, water, and camera.',
      guidePhone: process.env.CYNOPHEL_GUIDE_PHONE ?? undefined,
    }
  }

  if (booking.booking_type === 'safari') {
    const { data } = await supabase
      .from('safaris')
      .select('title, destination')
      .eq('id', booking.reference_id)
      .maybeSingle()
    return {
      name: data?.title ?? fallbackName,
      location: data?.destination ?? fallbackLocation,
      whatToBring: 'Neutral clothing, hat, binoculars, and malaria prophylaxis if advised.',
      guidePhone: process.env.CYNOPHEL_GUIDE_PHONE ?? undefined,
    }
  }

  if (booking.booking_type === 'package') {
    const { data } = await supabase
      .from('packages')
      .select('title')
      .eq('id', booking.reference_id)
      .maybeSingle()
    return {
      name: data?.title ?? fallbackName,
      location: fallbackLocation,
      whatToBring: 'Passport, travel insurance, and packing list from your itinerary.',
      guidePhone: process.env.CYNOPHEL_GUIDE_PHONE ?? undefined,
    }
  }

  return { name: fallbackName, location: fallbackLocation }
}

async function eligibleBookings(): Promise<BookingRow[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('bookings')
    .select(
      'id, booking_number, booking_type, reference_id, start_date, end_date, contact_email, contact_phone, contact_name, metadata, status',
    )
    .in('status', ['confirmed', 'completed'])

  if (error) throw error
  return (data ?? []) as BookingRow[]
}

export async function processBookingReminders(): Promise<{ sent: number; errors: string[] }> {
  const today = eatDateString()
  const hour = eatHour()
  const errors: string[] = []
  let sent = 0

  const bookings = await eligibleBookings()

  for (const booking of bookings) {
    const ctx = await loadResourceContext(booking)
    const start = dateOnly(booking.start_date)
    const end = dateOnly(booking.end_date ?? booking.start_date)
    const reminder48Target = addDays(start, -2)

    try {
      if (today === reminder48Target && booking.contact_phone) {
        if (!(await alreadySent(booking.id, 'reminder_48h', 'whatsapp'))) {
          await notifyBookingReminder48h({
            phone: booking.contact_phone,
            bookingNumber: booking.booking_number,
            resourceName: ctx.name,
            location: ctx.location,
            meetingPoint: ctx.meetingPoint,
            guidePhone: ctx.guidePhone,
            whatToBring: ctx.whatToBring,
            startDate: start,
          })
          await logSent(booking.id, 'reminder_48h', 'whatsapp')
          sent += 1
        }
      }

      if (today === start && hour >= 7 && hour < 8 && booking.contact_phone) {
        if (!(await alreadySent(booking.id, 'reminder_day_of', 'whatsapp'))) {
          await notifyBookingReminderDayOf({
            phone: booking.contact_phone,
            bookingNumber: booking.booking_number,
            resourceName: ctx.name,
            location: ctx.location,
            meetingPoint: ctx.meetingPoint,
            guidePhone: ctx.guidePhone,
          })
          await logSent(booking.id, 'reminder_day_of', 'whatsapp')
          sent += 1
        }
      }

      const reviewTarget = addDays(end, 2)
      if (today === reviewTarget && booking.status === 'completed' && booking.contact_phone) {
        if (!(await alreadySent(booking.id, 'review_request', 'whatsapp'))) {
          const reviewUrl =
            process.env.GOOGLE_REVIEW_URL ??
            `${process.env.FRONTEND_URL ?? 'https://cynophel.co.tz'}/account/traveler`
          await notifyReviewRequest({
            phone: booking.contact_phone,
            resourceName: ctx.name,
            reviewUrl,
          })
          await logSent(booking.id, 'review_request', 'whatsapp')
          sent += 1
        }
      }
    } catch (error) {
      errors.push(
        `${booking.booking_number}: ${error instanceof Error ? error.message : 'reminder failed'}`,
      )
    }
  }

  return { sent, errors }
}

export async function notifyOnBookingConfirmed(booking: BookingRow): Promise<void> {
  const ctx = await loadResourceContext(booking)
  const start = dateOnly(booking.start_date)

  if (booking.contact_email && !(await alreadySent(booking.id, 'confirmation_email', 'email'))) {
    await notifyBookingConfirmedRich({
      email: booking.contact_email,
      bookingNumber: booking.booking_number,
      resourceName: ctx.name,
      location: ctx.location,
      startDate: start,
      channel: 'email',
    })
    await logSent(booking.id, 'confirmation_email', 'email')
  }

  if (booking.contact_phone && !(await alreadySent(booking.id, 'confirmation_whatsapp', 'whatsapp'))) {
    await notifyBookingConfirmedRich({
      phone: booking.contact_phone,
      bookingNumber: booking.booking_number,
      resourceName: ctx.name,
      location: ctx.location,
      startDate: start,
      channel: 'whatsapp',
    })
    await logSent(booking.id, 'confirmation_whatsapp', 'whatsapp')
  }

  if (!(await alreadySent(booking.id, 'admin_new_booking', 'whatsapp'))) {
    await notifyAdminNewBooking({
      bookingNumber: booking.booking_number,
      resourceName: ctx.name,
      customerName: booking.contact_name,
      startDate: start,
      bookingType: booking.booking_type,
    })
    await logSent(booking.id, 'admin_new_booking', 'whatsapp')
  }
}
