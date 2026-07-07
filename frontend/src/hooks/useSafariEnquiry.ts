import { useMutation } from '@tanstack/react-query'
import { useAuth } from '@/context/AuthContext'
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client'

export interface SafariEnquiryInput {
  safariId?: string | null
  safariSlug?: string
  safariTitle?: string
  fullName: string
  email: string
  phone?: string
  preferredStart?: string
  preferredEnd?: string
  guests?: number
  durationDays?: number
  privateGroup?: boolean
  addons?: string
  message?: string
}

export function useSubmitSafariEnquiry() {
  const { user } = useAuth()

  return useMutation({
    mutationFn: async (input: SafariEnquiryInput) => {
      if (!isSupabaseConfigured()) {
        throw new Error('not-configured')
      }

      const client = createClient()

      const row = {
        safari_id: input.safariId ?? null,
        safari_slug: input.safariSlug ?? null,
        safari_title: input.safariTitle ?? null,
        user_id: user?.id ?? null,
        full_name: input.fullName,
        email: input.email,
        phone: input.phone || null,
        preferred_start: input.preferredStart || null,
        preferred_end: input.preferredEnd || null,
        guests: input.guests ?? null,
        duration_days: input.durationDays ?? null,
        private_group: input.privateGroup ?? false,
        addons: input.addons || null,
        message: input.message || null,
      }

      const { error } = await client.from('safari_enquiries').insert(row)
      if (error) throw error

      try {
        await client.functions.invoke('send-safari-enquiry-email', {
          body: {
            full_name: input.fullName,
            email: input.email,
            phone: input.phone,
            safari_title: input.safariTitle,
            safari_slug: input.safariSlug,
            preferred_start: input.preferredStart,
            preferred_end: input.preferredEnd,
            guests: input.guests,
            duration_days: input.durationDays,
            private_group: input.privateGroup,
            addons: input.addons,
            message: input.message,
          },
        })
      } catch {
        // Email is best-effort; enquiry is saved.
      }

      return { ok: true }
    },
  })
}
