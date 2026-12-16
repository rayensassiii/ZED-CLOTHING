import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { DEFAULT_STORE_SETTINGS, fetchPublicStoreSettings } from '../services/settings'
import { StoreSettingsContext } from './storeSettings'

export default function StoreSettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_STORE_SETTINGS)
  const mounted = useRef(true)

  const load = useCallback(async () => {
    try {
      const data = await fetchPublicStoreSettings()
      if (mounted.current) setSettings({ ...DEFAULT_STORE_SETTINGS, ...data })
    } catch {
      // Public settings are optional; keep the safe defaults.
    }
  }, [])

  useEffect(() => {
    mounted.current = true
    load()
    return () => {
      mounted.current = false
    }
  }, [load])

  const value = useMemo(() => ({ settings, refresh: load }), [settings, load])

  return <StoreSettingsContext.Provider value={value}>{children}</StoreSettingsContext.Provider>
}
