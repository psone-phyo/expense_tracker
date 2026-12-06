import { useState, type FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../auth/useAuth'
import { Button, ErrorMessage, Field, inputClass } from '../components/ui'
import { supabase } from '../lib/supabase'

type Mode = 'signin' | 'signup'

// Email + password instead of magic links on purpose: on iPhone, a magic link
// opens in Safari, which has separate storage from the Home Screen app,
// so the installed app would never see the login.

export default function LoginPage() {
  const { session } = useAuth()
  const location = useLocation()
  const [mode, setMode] = useState<Mode>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const [notice, setNotice] = useState<string | null>(null)

  if (session) {
    const from = (location.state as { from?: string } | null)?.from ?? '/'
    return <Navigate to={from} replace />
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault() // stop the browser from reloading the page
    setBusy(true)
    setError(null)
    setNotice(null)

    const { data, error } =
      mode === 'signin'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password })

    setBusy(false)
    if (error) return setError(error)
    if (mode === 'signup' && !data.session) {
      setNotice('Account created. Check your email to confirm it, then sign in here.')
      setMode('signin')
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-6 py-12">
      <img src="/favicon.svg" alt="" className="mb-6 size-14" />
      <h1 className="text-2xl font-bold">Expense Tracker</h1>
      <p className="mt-1 text-slate-500">See where your money goes and what you can cut.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <Field label="Email">
          <input
            className={inputClass}
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field label="Password">
          <input
            className={inputClass}
            type="password"
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            minLength={6}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>

        <ErrorMessage error={error} />
        {notice && <p className="rounded-xl bg-brand-50 px-3 py-2 text-sm text-brand-700">{notice}</p>}

        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
        </Button>
      </form>

      <button
        type="button"
        className="mt-6 text-sm text-slate-600 underline-offset-4 hover:underline"
        onClick={() => {
          setMode(mode === 'signin' ? 'signup' : 'signin')
          setError(null)
        }}
      >
        {mode === 'signin' ? "No account yet? Create one" : 'Already have an account? Sign in'}
      </button>
    </main>
  )
}
