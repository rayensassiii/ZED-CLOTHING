import { createContext, useContext } from 'react'
import { DEFAULT_STORE_SETTINGS } from '../services/settings'

export const StoreSettingsContext = createContext({
  settings: DEFAULT_STORE_SETTINGS,
  refresh: async () => {},
})

export function useStoreSettings() {
  return useContext(StoreSettingsContext)
}
