'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client'
import type { AccountType, Profile } from '@/types/content'

const AVATAR_BUCKET = 'avatars'
const MAX_AVATAR_BYTES = 2 * 1024 * 1024

interface AuthContextValue {
  user: User | null
  session: Session | null
  profile: Profile | null
  accountType: AccountType
  loading: boolean
  isConfigured: boolean
  signUp: (
    email: string,
    password: string,
    fullName: string,
    accountType: AccountType,
  ) => Promise<{ error: string | null }>
  signIn: (email: string, password: string) => Promise<{ error: string | null }>
  signInWithGoogle: (accountType?: AccountType) => Promise<{ error: string | null }>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<{ error: string | null }>
  updatePassword: (password: string) => Promise<{ error: string | null }>
  updateProfile: (
    updates: Partial<Pick<Profile, 'full_name' | 'phone' | 'avatar_url'>>,
  ) => Promise<{ error: string | null }>
  uploadAvatar: (file: File) => Promise<{ error: string | null; url: string | null }>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function authCallbackUrl(next: string): string {
  return `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`
}

async function loadProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await createClient()
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw error
  const row = data as Profile | null
  if (row && !row.account_type) {
    row.account_type = 'traveler'
  }
  return row
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(isSupabaseConfigured())
  const isConfigured = isSupabaseConfigured()

  const accountType: AccountType = profile?.account_type ?? 'traveler'

  const refreshProfile = useCallback(async (userId: string) => {
    if (!isConfigured) return
    try {
      const next = await loadProfile(userId)
      setProfile(next)
    } catch {
      setProfile(null)
    }
  }, [isConfigured])

  useEffect(() => {
    if (!isConfigured) {
      setLoading(false)
      return
    }

    const client = createClient()

    void client.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setUser(data.session?.user ?? null)
      if (data.session?.user) {
        void refreshProfile(data.session.user.id)
      }
      setLoading(false)
    })

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setUser(nextSession?.user ?? null)
      if (nextSession?.user) {
        void refreshProfile(nextSession.user.id)
      } else {
        setProfile(null)
      }
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [isConfigured, refreshProfile])

  const signUp = useCallback(
    async (email: string, password: string, fullName: string, type: AccountType) => {
      if (!isConfigured) {
        return { error: 'Account creation requires Supabase configuration.' }
      }

      const { error } = await createClient().auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: authCallbackUrl('/account'),
          data: { full_name: fullName, account_type: type },
        },
      })

      return { error: error?.message ?? null }
    },
    [isConfigured],
  )

  const signIn = useCallback(async (email: string, password: string) => {
    if (!isConfigured) {
      return { error: 'Sign in requires Supabase configuration.' }
    }

    const { error } = await createClient().auth.signInWithPassword({ email, password })
    return { error: error?.message ?? null }
  }, [isConfigured])

  const signInWithGoogle = useCallback(
    async (type: AccountType = 'traveler') => {
      if (!isConfigured) {
        return { error: 'Google sign in requires Supabase configuration.' }
      }

      const redirectPath = type === 'host' ? '/account/host' : '/account/traveler'
      const { error } = await createClient().auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: authCallbackUrl(redirectPath),
          queryParams: type === 'host' ? { account_type: 'host' } : undefined,
        },
      })

      return { error: error?.message ?? null }
    },
    [isConfigured],
  )

  const signOut = useCallback(async () => {
    if (!isConfigured) return
    await createClient().auth.signOut()
    setProfile(null)
  }, [isConfigured])

  const resetPassword = useCallback(
    async (email: string) => {
      if (!isConfigured) {
        return { error: 'Password reset requires Supabase configuration.' }
      }

      const { error } = await createClient().auth.resetPasswordForEmail(email, {
        redirectTo: authCallbackUrl('/reset-password'),
      })

      return { error: error?.message ?? null }
    },
    [isConfigured],
  )

  const updatePassword = useCallback(
    async (password: string) => {
      if (!isConfigured) {
        return { error: 'Password update requires Supabase configuration.' }
      }

      const { error } = await createClient().auth.updateUser({ password })
      return { error: error?.message ?? null }
    },
    [isConfigured],
  )

  const updateProfile = useCallback(
    async (updates: Partial<Pick<Profile, 'full_name' | 'phone' | 'avatar_url'>>) => {
      if (!isConfigured || !user) {
        return { error: 'You must be signed in to update your profile.' }
      }

      const { error } = await createClient()
        .from('profiles')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', user.id)

      if (!error) {
        await refreshProfile(user.id)
      }

      return { error: error?.message ?? null }
    },
    [isConfigured, user, refreshProfile],
  )

  const uploadAvatar = useCallback(
    async (file: File) => {
      if (!isConfigured || !user) {
        return { error: 'You must be signed in to upload an avatar.', url: null }
      }

      if (!file.type.startsWith('image/')) {
        return { error: 'Please choose an image file.', url: null }
      }

      if (file.size > MAX_AVATAR_BYTES) {
        return { error: 'Image must be 2 MB or smaller.', url: null }
      }

      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
      const path = `${user.id}/avatar.${ext}`

      const client = createClient()
      const { error: uploadError } = await client.storage
        .from(AVATAR_BUCKET)
        .upload(path, file, { upsert: true, contentType: file.type })

      if (uploadError) {
        return { error: uploadError.message, url: null }
      }

      const {
        data: { publicUrl },
      } = client.storage.from(AVATAR_BUCKET).getPublicUrl(path)

      const cacheBustedUrl = `${publicUrl}?t=${Date.now()}`
      const { error: profileError } = await updateProfile({ avatar_url: cacheBustedUrl })

      if (profileError) {
        return { error: profileError, url: null }
      }

      return { error: null, url: cacheBustedUrl }
    },
    [isConfigured, user, updateProfile],
  )

  const value = useMemo(
    () => ({
      user,
      session,
      profile,
      accountType,
      loading,
      isConfigured,
      signUp,
      signIn,
      signInWithGoogle,
      signOut,
      resetPassword,
      updatePassword,
      updateProfile,
      uploadAvatar,
    }),
    [
      user,
      session,
      profile,
      accountType,
      loading,
      isConfigured,
      signUp,
      signIn,
      signInWithGoogle,
      signOut,
      resetPassword,
      updatePassword,
      updateProfile,
      uploadAvatar,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
