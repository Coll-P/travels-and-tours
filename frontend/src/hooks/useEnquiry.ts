import { useMutation } from '@tanstack/react-query'
import { useAuth } from '@/context/AuthContext'
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client'

export interface EnquiryInput {
  packageId?: string | null
  packageSlug?: string
  packageTitle?: string
  fullName: string
  email: string
  phone?: string
  preferredStart?: string
  preferredEnd?: string
  guests?: number
  message?: string
}

export function useSubmitEnquiry() {
  const { user } = useAuth()

  return useMutation({
    mutationFn: async (input: EnquiryInput) => {
      if (!isSupabaseConfigured()) {
        throw new Error('not-configured')
      }

      const client = createClient()

      const row = {
        package_id: input.packageId ?? null,
        package_slug: input.packageSlug ?? null,
        package_title: input.packageTitle ?? null,
        user_id: user?.id ?? null,
        full_name: input.fullName,
        email: input.email,
        phone: input.phone || null,
        preferred_start: input.preferredStart || null,
        preferred_end: input.preferredEnd || null,
        guests: input.guests ?? null,
        message: input.message || null,
      }

      const { error } = await client.from('package_enquiries').insert(row)
      if (error) throw error

      // Best-effort admin email — enquiry is already saved if this fails.
      try {
        await client.functions.invoke('send-enquiry-email', {
          body: {
            full_name: input.fullName,
            email: input.email,
            phone: input.phone,
            package_title: input.packageTitle,
            package_slug: input.packageSlug,
            preferred_start: input.preferredStart,
            preferred_end: input.preferredEnd,
            guests: input.guests,
            message: input.message,
          },
        })
      } catch {
        // Email delivery is optional in Phase 1; ignore failures.
      }

      return { ok: true }
    },
  })
}
