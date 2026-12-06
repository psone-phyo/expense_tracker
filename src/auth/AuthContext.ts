import type { Session, User } from '@supabase/supabase-js'
import { createContext } from 'react'

export interface AuthState {
  session: Session | null
  user: User | null
  /** True until Supabase has told us whether a saved session exists. */
  loading: boolean
  signOut: () => Promise<void>
}

// Context = a value any component below the Provider can read,
// without passing it down through every component as a prop.
export const AuthContext = createContext<AuthState | null>(null)
