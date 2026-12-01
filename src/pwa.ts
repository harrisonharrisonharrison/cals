/**
 * Service worker registration + update checks.
 *
 * Installed iOS PWAs rarely look for a new service worker on their own, so we
 * check whenever the app comes back to the foreground (and every 30 min while
 * open). With registerType 'autoUpdate', the new worker takes over as soon as it
 * installs and the page reloads into the new version: no need to re-add the
 * home-screen icon. (Only a changed *icon* needs that; iOS caches icons at install.)
 */
import { registerSW } from 'virtual:pwa-register'

export const BUILD_TIME: string = __BUILD_TIME__

let registration: ServiceWorkerRegistration | undefined

export function startPwa() {
  if (!('serviceWorker' in navigator)) return
  registerSW({
    immediate: true,
    onRegisteredSW(_url, reg) {
      registration = reg
      if (!reg) return
      const check = () => {
        if (navigator.onLine) void reg.update().catch(() => {})
      }
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') check()
      })
      setInterval(check, 30 * 60 * 1000)
    },
  })
}

/**
 * 'updating' → a new version was found; the page reloads into it by itself.
 * 'current'  → already up to date.
 * 'unavailable' → no service worker (dev server or unsupported browser).
 */
export async function checkForUpdate(): Promise<'updating' | 'current' | 'unavailable'> {
  if (!registration) return 'unavailable'
  await registration.update()
  return registration.installing || registration.waiting ? 'updating' : 'current'
}
