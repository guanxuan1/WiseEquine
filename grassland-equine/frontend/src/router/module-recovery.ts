const recoveryKey = 'equine.module-reload'
const retryInterval = 60_000

// An old document can still reference chunks removed by a release or by Vite reoptimizing dependencies.
export function canRetryModuleLoad(error: unknown) {
  if (!(error instanceof Error) || !navigator.onLine) return false
  if (!/Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS/i.test(error.message)) return false
  try {
    const now = Date.now()
    if (now - Number(sessionStorage.getItem(recoveryKey)) < retryInterval) return false
    sessionStorage.setItem(recoveryKey, String(now))
    return true
  } catch {
    // Without session storage the reload cannot be bounded across documents.
    return false
  }
}
