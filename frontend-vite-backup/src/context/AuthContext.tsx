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
import { isSupabaseConfigured, requireSupabase } from '@/lib/supabase'
import type { AccountType, Profile } from '@/types/content'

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
  updateProfile: (updates: Pick<Profile, 'full_name' | 'phone'>) => Promise<{ error: string | null }>
}

const AuthContext = createContext<AuthContextValue | null>(null)

async function loadProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await requireSupabase()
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

    const client = requireSupabase()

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

      const { error } = await requireSupabase().auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName, account_type: type } },
      })

      return { error: error?.message ?? null }
    },
    [isConfigured],
  )

  const signIn = useCallback(async (email: string, password: string) => {
    if (!isConfigured) {
      return { error: 'Sign in requires Supabase configuration.' }
    }

    const { error } = await requireSupabase().auth.signInWithPassword({ email, password })
    return { error: error?.message ?? null }
  }, [isConfigured])

  const signInWithGoogle = useCallback(
    async (type: AccountType = 'traveler') => {
      if (!isConfigured) {
        return { error: 'Google sign in requires Supabase configuration.' }
      }

      const redirectPath = type === 'host' ? '/account/host' : '/account/traveler'
      const { error } = await requireSupabase().auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}${redirectPath}`,
          queryParams: type === 'host' ? { account_type: 'host' } : undefined,
        },
      })

      return { error: error?.message ?? null }
    },
    [isConfigured],
  )

  const signOut = useCallback(async () => {
    if (!isConfigured) return
    await requireSupabase().auth.signOut()
    setProfile(null)
  }, [isConfigured])

  const updateProfile = useCallback(
    async (updates: Pick<Profile, 'full_name' | 'phone'>) => {
      if (!isConfigured || !user) {
        return { error: 'You must be signed in to update your profile.' }
      }

      const { error } = await requireSupabase()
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
      updateProfile,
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
      updateProfile,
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
