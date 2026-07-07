// Supabase Edge Function: send-enquiry-email
//
// Emails the Cynophel admin when a package enquiry is submitted.
// Deploy:  supabase functions deploy send-enquiry-email
// Secrets: supabase secrets set RESEND_API_KEY=...  CYNOPHEL_ADMIN_EMAIL=info@cynophel.co.tz
//
// The frontend invokes this after inserting into public.package_enquiries.
// If the function is not deployed, the enquiry is still saved to the database.

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts'

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')
const ADMIN_EMAIL = Deno.env.get('CYNOPHEL_ADMIN_EMAIL') ?? 'info@cynophel.co.tz'
const FROM_EMAIL = Deno.env.get('CYNOPHEL_FROM_EMAIL') ?? 'Cynophel <enquiries@cynophel.com>'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

interface EnquiryPayload {
  full_name: string
  email: string
  phone?: string
  package_title?: string
  package_slug?: string
  preferred_start?: string
  preferred_end?: string
  guests?: number
  message?: string
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const enquiry = (await req.json()) as EnquiryPayload

    if (!RESEND_API_KEY) {
      return new Response(
        JSON.stringify({ ok: false, error: 'RESEND_API_KEY not configured' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    const rows = [
      ['Package', enquiry.package_title ?? enquiry.package_slug ?? '—'],
      ['Name', enquiry.full_name],
      ['Email', enquiry.email],
      ['Phone', enquiry.phone ?? '—'],
      ['Preferred dates', [enquiry.preferred_start, enquiry.preferred_end].filter(Boolean).join(' → ') || '—'],
      ['Guests', enquiry.guests != null ? String(enquiry.guests) : '—'],
      ['Message', enquiry.message ?? '—'],
    ]
      .map(([label, value]) => `<tr><td style="padding:6px 12px;font-weight:600">${label}</td><td style="padding:6px 12px">${value}</td></tr>`)
      .join('')

    const html = `
      <h2>New package enquiry</h2>
      <table style="border-collapse:collapse">${rows}</table>
    `

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [ADMIN_EMAIL],
        reply_to: enquiry.email,
        subject: `New enquiry: ${enquiry.package_title ?? 'Package'} — ${enquiry.full_name}`,
        html,
      }),
    })

    if (!res.ok) {
      const detail = await res.text()
      return new Response(JSON.stringify({ ok: false, error: detail }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    return new Response(JSON.stringify({ ok: false, error: String(error) }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
