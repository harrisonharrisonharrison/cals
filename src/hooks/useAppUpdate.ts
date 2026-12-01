import { useState } from 'react'
import { BUILD_TIME, checkForUpdate } from '../pwa'

/** App version info + a manual "check for updates" action for Settings. */
export function useAppUpdate() {
  const [checking, setChecking] = useState(false)

  return {
    builtAt: new Date(BUILD_TIME),
    checking,
    /** Resolves to a short status message. May reload the page instead. */
    async check(): Promise<string> {
      setChecking(true)
      try {
        const r = await checkForUpdate()
        if (r === 'updating') return 'Update found. Reloading…'
        if (r === 'unavailable') {
          window.location.reload()
          return 'Reloading…'
        }
        return "You're on the latest version"
      } catch {
        return "Couldn't check for updates. Are you offline?"
      } finally {
        setChecking(false)
      }
    },
  }
}
