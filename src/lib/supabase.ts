import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

/** False until .env.local has both values — the app then shows a setup screen. */
export const isSupabaseConfigured = Boolean(url && anonKey)

// One shared client for the whole app. It stores the login session in
// localStorage and refreshes the access token automatically.
export const supabase = createClient(
  url ?? 'http://localhost:54321',
  anonKey ?? 'missing-anon-key',
)
