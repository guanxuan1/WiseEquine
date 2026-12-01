/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PORTAL_API_ENABLED?: string
  readonly VITE_API_BASE_URL?: string
  readonly VITE_SENTRY_DSN?: string
  readonly VITE_BREEDING_SITE_URL?: string
  readonly VITE_RANCH_SITE_URL?: string
  readonly VITE_TRADE_SITE_URL?: string
  readonly VITE_RACING_SITE_URL?: string
}
