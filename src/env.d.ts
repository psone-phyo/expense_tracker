/// <reference types="vite/client" />

// Tell TypeScript which VITE_ variables exist (see .env.example).
interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_ANON_KEY?: string
  readonly VITE_CURRENCY?: string
  readonly VITE_CURRENCY_DECIMALS?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
