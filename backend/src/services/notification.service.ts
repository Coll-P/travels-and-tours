const RESEND_API_KEY = process.env.RESEND_API_KEY
const ADMIN_EMAIL = process.env.CYNOPHEL_ADMIN_EMAIL ?? 'info@cynophel.co.tz'
const FROM_EMAIL = process.env.CYNOPHEL_FROM_EMAIL ?? 'Cynophel <noreply@cynophel.co.tz>'
const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN
const TWILIO_WHATSAPP_FROM = process.env.TWILIO_WHATSAPP_FROM
const ADMIN_WHATSAPP = process.env.CYNOPHEL_ADMIN_WHATSAPP

export interface EmailPayload {
  to: string | string[]
  subject: string
  html: string
  replyTo?: string
}

export interface WhatsAppPayload {
  to: string
  body: string
}

export async function sendEmail(payload: EmailPayload): Promise<{ ok: boolean; error?: string }> {
  if (!RESEND_API_KEY) {
    console.warn('[notification] RESEND_API_KEY not set — email skipped:', payload.subject)
    return { ok: false, error: 'Email not configured' }
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: Array.isArray(payload.to) ? payload.to : [payload.to],
        reply_to: payload.replyTo,
        subject: payload.subject,
        html: payload.html,
      }),
    })

    if (!response.ok) {
      const detail = await response.text()
      console.error('[notification] email failed:', detail)
      return { ok: false, error: detail }
    }

    return { ok: true }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Email send failed'
    console.error('[notification] email error:', message)
    return { ok: false, error: message }
  }
}

export async function sendWhatsApp(payload: WhatsAppPayload): Promise<{ ok: boolean; error?: string }> {
  if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_WHATSAPP_FROM) {
    console.warn('[notification] WhatsApp not configured — message skipped:', payload.body.slice(0, 80))
    return { ok: false, error: 'WhatsApp not configured' }
  }

  const to = payload.to.startsWith('whatsapp:') ? payload.to : `whatsapp:${payload.to.replace(/\D/g, '').replace(/^0/, '255')}`

  try {
    const auth = Buffer.from(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`).toString('base64')
    const body = new URLSearchParams({
      From: TWILIO_WHATSAPP_FROM.startsWith('whatsapp:')
        ? TWILIO_WHATSAPP_FROM
        : `whatsapp:${TWILIO_WHATSAPP_FROM}`,
      To: to,
      Body: payload.body,
    })

    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`,
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body,
      },
    )

    if (!response.ok) {
      const detail = await response.text()
      console.error('[notification] WhatsApp failed:', detail)
      return { ok: false, error: detail }
    }

    return { ok: true }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'WhatsApp send failed'
    return { ok: false, error: message }
  }
}

export function adminEmail(): string {
  return ADMIN_EMAIL
}

export function adminWhatsApp(): string | null {
  return ADMIN_WHATSAPP ?? null
}

export async function notifyBookingConfirmedRich(params: {
  email?: string
  phone?: string
  bookingNumber: string
  resourceName: string
  location: string
  startDate: string
  channel: 'email' | 'whatsapp'
}) {
  const dateLabel = new Date(`${params.startDate}T12:00:00Z`).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  if (params.channel === 'email' && params.email) {
    const html = `<p>Your booking <strong>${params.bookingNumber}</strong> for <strong>${params.resourceName}</strong> is confirmed.</p>
<p><strong>Date:</strong> ${dateLabel}<br><strong>Location:</strong> ${params.location}</p>
<p>Thank you for travelling with Cynophel. We will send WhatsApp reminders before your trip.</p>`
    await sendEmail({
      to: params.email,
      subject: `Booking confirmed — ${params.bookingNumber}`,
      html,
    })
    return
  }

  if (params.channel === 'whatsapp' && params.phone) {
    await sendWhatsApp({
      to: params.phone,
      body: `Cynophel — Booking confirmed!\n\nRef: ${params.bookingNumber}\n${params.resourceName}\n${dateLabel}\n${params.location}\n\nSafe travels!`,
    })
  }
}

export async function notifyBookingReminder48h(params: {
  phone: string
  bookingNumber: string
  resourceName: string
  location: string
  startDate: string
  meetingPoint?: string
  guidePhone?: string
  whatToBring?: string
}) {
  const lines = [
    `Cynophel — Trip in 2 days`,
    `Ref: ${params.bookingNumber}`,
    params.resourceName,
    `Check-in / start: ${params.startDate}`,
    `Location: ${params.location}`,
  ]
  if (params.meetingPoint) lines.push(`Meeting point: ${params.meetingPoint}`)
  if (params.guidePhone) lines.push(`Guide contact: ${params.guidePhone}`)
  if (params.whatToBring) lines.push(`Bring: ${params.whatToBring}`)
  await sendWhatsApp({ to: params.phone, body: lines.join('\n') })
}

export async function notifyBookingReminderDayOf(params: {
  phone: string
  bookingNumber: string
  resourceName: string
  location: string
  meetingPoint?: string
  guidePhone?: string
}) {
  const lines = [
    `Cynophel — Today is the day!`,
    `Ref: ${params.bookingNumber}`,
    params.resourceName,
    params.location,
  ]
  if (params.meetingPoint) lines.push(`Meet at: ${params.meetingPoint}`)
  if (params.guidePhone) lines.push(`Guide: ${params.guidePhone}`)
  lines.push('Have a wonderful experience with Cynophel.')
  await sendWhatsApp({ to: params.phone, body: lines.join('\n') })
}

export async function notifyReviewRequest(params: {
  phone: string
  resourceName: string
  reviewUrl: string
}) {
  await sendWhatsApp({
    to: params.phone,
    body: `Cynophel — How was ${params.resourceName}? We would love your feedback.\n\nLeave a review: ${params.reviewUrl}\n\nThank you for travelling with us!`,
  })
}

export async function notifyAdminNewBooking(params: {
  bookingNumber: string
  resourceName: string
  customerName: string
  startDate: string
  bookingType: string
}) {
  const adminWa = adminWhatsApp()
  const body = `New Cynophel booking\n${params.bookingNumber}\n${params.bookingType}: ${params.resourceName}\nGuest: ${params.customerName}\nStart: ${params.startDate}`

  await sendEmail({
    to: ADMIN_EMAIL,
    subject: `New booking — ${params.bookingNumber}`,
    html: `<p>${body.replace(/\n/g, '<br>')}</p>`,
  })

  if (adminWa) {
    await sendWhatsApp({ to: adminWa, body })
  }
}

export async function notifyListingApproved(params: {
  hostEmail: string
  hostPhone?: string | null
  listingTitle: string
}) {
  const html = `<p>Your listing <strong>${params.listingTitle}</strong> has been approved and is now live on Cynophel.</p>`
  await sendEmail({
    to: params.hostEmail,
    subject: `Listing approved: ${params.listingTitle}`,
    html,
  })
  if (params.hostPhone) {
    await sendWhatsApp({
      to: params.hostPhone,
      body: `Cynophel: Your listing "${params.listingTitle}" is now live.`,
    })
  }
}

export async function notifyListingRejected(params: {
  hostEmail: string
  hostPhone?: string | null
  listingTitle: string
  note?: string | null
}) {
  const html = `<p>Your listing <strong>${params.listingTitle}</strong> needs changes before it can go live.</p>${params.note ? `<p>${params.note}</p>` : ''}`
  await sendEmail({
    to: params.hostEmail,
    subject: `Listing update required: ${params.listingTitle}`,
    html,
  })
  if (params.hostPhone) {
    await sendWhatsApp({
      to: params.hostPhone,
      body: `Cynophel: Your listing "${params.listingTitle}" needs updates. Check your email for details.`,
    })
  }
}

export async function notifyBookingConfirmed(params: {
  email: string
  phone?: string | null
  bookingNumber: string
  resourceName: string
}) {
  const html = `<p>Your booking <strong>${params.bookingNumber}</strong> for ${params.resourceName} is confirmed. Thank you for travelling with Cynophel.</p>`
  await sendEmail({ to: params.email, subject: `Booking confirmed — ${params.bookingNumber}`, html })
  if (params.phone) {
    await sendWhatsApp({
      to: params.phone,
      body: `Cynophel: Booking ${params.bookingNumber} confirmed for ${params.resourceName}.`,
    })
  }
}

export async function notifyStaffInvite(params: { email: string; role: string }) {
  await sendEmail({
    to: params.email,
    subject: 'You have been invited to Cynophel Admin',
    html: `<p>You have been invited as <strong>${params.role.replace('_', ' ')}</strong> on the Cynophel admin portal. Sign in at the admin login page with this email to complete MFA setup.</p>`,
  })
}

export async function notifyListingInfoRequested(params: {
  hostEmail: string
  hostPhone?: string | null
  listingTitle: string
  message: string
}) {
  const html = `<p>We need more information about your listing <strong>${params.listingTitle}</strong> before we can approve it.</p><p>${params.message}</p>`
  await sendEmail({
    to: params.hostEmail,
    subject: `More info needed: ${params.listingTitle}`,
    html,
  })
  if (params.hostPhone) {
    await sendWhatsApp({
      to: params.hostPhone,
      body: `Cynophel: We need more info for "${params.listingTitle}". Check your email for details.`,
    })
  }
}

export async function notifyHostAccountApproved(params: {
  hostEmail: string
  hostPhone?: string | null
  hostName?: string | null
}) {
  const name = params.hostName ?? 'Host'
  const html = `<p>Hi ${name},</p><p>Your Cynophel host account has been approved. You can now submit listings for review.</p>`
  await sendEmail({ to: params.hostEmail, subject: 'Host account approved — Cynophel', html })
  if (params.hostPhone) {
    await sendWhatsApp({
      to: params.hostPhone,
      body: 'Cynophel: Your host account is approved. You can now submit listings.',
    })
  }
}

export async function notifyHostCheckRejected(params: {
  hostEmail: string
  hostPhone?: string | null
  checkLabel: string
  note?: string | null
}) {
  const html = `<p>Your host ${params.checkLabel} verification needs attention.</p>${params.note ? `<p>${params.note}</p>` : '<p>Please sign in to your host account and resubmit the required documents.</p>'}`
  await sendEmail({
    to: params.hostEmail,
    subject: `Host ${params.checkLabel} update required — Cynophel`,
    html,
  })
  if (params.hostPhone) {
    await sendWhatsApp({
      to: params.hostPhone,
      body: `Cynophel: Your host ${params.checkLabel} verification needs updates. Check your email.`,
    })
  }
}

export async function notifyHostAccountSuspended(params: {
  hostEmail: string
  hostPhone?: string | null
  reason: string
}) {
  const html = `<p>Your Cynophel host account has been suspended.</p><p>Reason: ${params.reason}</p><p>Contact support if you believe this is an error.</p>`
  await sendEmail({ to: params.hostEmail, subject: 'Host account suspended — Cynophel', html })
  if (params.hostPhone) {
    await sendWhatsApp({
      to: params.hostPhone,
      body: `Cynophel: Your host account has been suspended. Check your email for details.`,
    })
  }
}

export async function notifyHostAccountBanned(params: {
  hostEmail: string
  hostPhone?: string | null
  reason: string
}) {
  const html = `<p>Your Cynophel host account has been permanently banned.</p><p>Reason: ${params.reason}</p>`
  await sendEmail({ to: params.hostEmail, subject: 'Host account banned — Cynophel', html })
  if (params.hostPhone) {
    await sendWhatsApp({
      to: params.hostPhone,
      body: 'Cynophel: Your host account has been banned. Check your email for details.',
    })
  }
}

export async function notifyLicenceReminder(params: {
  hostEmail: string
  hostPhone?: string | null
  expiryDate?: string | null
}) {
  const expiry = params.expiryDate ? ` on ${params.expiryDate}` : ' soon'
  const html = `<p>Your tourism board licence is expiring${expiry}. Please renew and upload updated documents in your host account to avoid suspension.</p>`
  await sendEmail({ to: params.hostEmail, subject: 'Licence renewal reminder — Cynophel', html })
  if (params.hostPhone) {
    await sendWhatsApp({
      to: params.hostPhone,
      body: `Cynophel: Your tourism licence is expiring${expiry}. Renew to keep your account active.`,
    })
  }
}

export async function notifyVerificationEscalation(params: {
  listingTitle: string
  hostName: string
  daysWaiting: number
}) {
  await sendEmail({
    to: ADMIN_EMAIL,
    subject: `Listing verification overdue: ${params.listingTitle}`,
    html: `<p>Listing <strong>${params.listingTitle}</strong> by ${params.hostName} has been waiting ${params.daysWaiting} working days and needs senior review.</p>`,
  })
}
