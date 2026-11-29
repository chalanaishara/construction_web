
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import apiRequest from '../services/api'

type Language = 'English' | 'Sinhala'

type Preferences = {
  darkMode: boolean
  language: Language
}

type PreferencesContextType = Preferences & {
  loading: boolean
  refreshPreferences: () => Promise<void>
  updatePreferences: (updates: Partial<Preferences>) => Promise<void>
}

const defaultPreferences: Preferences = {
  darkMode: false,
  language: 'English',
}

const PreferencesContext = createContext<PreferencesContextType | undefined>(
  undefined
)

function getSavedPreferences(): Preferences {
  try {
    const saved = localStorage.getItem('preferences')

    if (saved) {
      return { ...defaultPreferences, ...JSON.parse(saved) }
    }
  } catch {
    // Use default preferences if saved data is invalid.
  }

  return defaultPreferences
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences>(
    getSavedPreferences
  )
  const [loading, setLoading] = useState(false)

  const applyPreferences = (newPreferences: Preferences) => {
    setPreferences(newPreferences)
    localStorage.setItem('preferences', JSON.stringify(newPreferences))
  }

  const refreshPreferences = useCallback(async () => {
    if (!localStorage.getItem('token')) return

    try {
      setLoading(true)

      const response = await apiRequest('/settings')
      const settings = response.settings ?? response.data?.settings ?? response.data ?? response

      const newPreferences: Preferences = {
        darkMode: settings.darkMode ?? false,
        language: settings.language === 'Sinhala' ? 'Sinhala' : 'English',
      }

      applyPreferences(newPreferences)
    } catch (error) {
      console.error('Failed to load preferences:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  const updatePreferences = async (updates: Partial<Preferences>) => {
    const updatedPreferences = {
      ...preferences,
      ...updates,
    }

    await apiRequest('/settings', {
      method: 'PUT',
      body: JSON.stringify(updates),
    })

    applyPreferences(updatedPreferences)
  }

  useEffect(() => {
    refreshPreferences()

    const handleReload = () => {
      refreshPreferences()
    }

    window.addEventListener('preferences:reload', handleReload)

    return () => {
      window.removeEventListener('preferences:reload', handleReload)
    }
  }, [refreshPreferences])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', preferences.darkMode)
  }, [preferences.darkMode])

  return (
    <PreferencesContext.Provider
      value={{
        ...preferences,
        loading,
        refreshPreferences,
        updatePreferences,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  )
}

export function usePreferences() {
  const context = useContext(PreferencesContext)

  if (!context) {
    throw new Error('usePreferences must be used inside PreferencesProvider')
  }

  return context
}
