/** Shown instead of the app until .env.local has the Supabase URL and key. */
export function SetupRequired() {
  return (
    <main className="mx-auto max-w-lg space-y-4 px-6 py-16">
      <h1 className="text-2xl font-bold">Almost there</h1>
      <p className="text-slate-600">
        The app can't reach Supabase yet. Create <code className="font-mono">.env.local</code> in the
        project root (copy <code className="font-mono">.env.example</code>) and set:
      </p>
      <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 text-sm text-slate-100">
        {`VITE_SUPABASE_URL=https://<project-ref>.supabase.co\nVITE_SUPABASE_ANON_KEY=<anon or publishable key>`}
      </pre>
      <p className="text-slate-600">Then restart <code className="font-mono">npm run dev</code>.</p>
    </main>
  )
}
