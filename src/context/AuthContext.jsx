import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    async function init() {
      if (!isSupabaseConfigured || !supabase) {
        if (mounted) setLoading(false)
        return
      }
      const { data } = await supabase.auth.getSession()
      const nextSession = data?.session || null
      if (!mounted) return
      setSession(nextSession)
      if (nextSession?.user) {
        await loadProfile(nextSession.user.id, mounted)
      } else {
        setProfile(null)
        setLoading(false)
      }
    }

    init()

    if (!isSupabaseConfigured || !supabase) return () => { mounted = false }

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      setSession(nextSession || null)
      if (nextSession?.user) {
        await loadProfile(nextSession.user.id, mounted)
      } else {
        setProfile(null)
        setLoading(false)
      }
    })

    return () => {
      mounted = false
      sub?.subscription?.unsubscribe()
    }
  }, [])

  async function loadProfile(userId, mounted = true) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, role')
        .eq('id', userId)
        .maybeSingle()
      if (error) throw error
      if (mounted) setProfile(data || null)
    } catch {
      if (mounted) setProfile(null)
    } finally {
      if (mounted) setLoading(false)
    }
  }

  const value = useMemo(() => ({
    session,
    user: session?.user || null,
    profile,
    isAdmin: profile?.role === 'admin',
    loading,
    isSupabaseConfigured,
    signIn: async (email, password) => {
      if (!supabase) throw new Error('Supabase non configuré.')
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
    },
    signOut: async () => {
      if (!supabase) return
      await supabase.auth.signOut()
    },
  }), [session, profile, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
