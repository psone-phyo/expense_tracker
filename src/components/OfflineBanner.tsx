import { useOnlineStatus } from '../hooks/useOnlineStatus'

/** v1 opens offline (cached app shell) but needs internet to load and save data. */
export function OfflineBanner() {
  const online = useOnlineStatus()
  if (online) return null
  return (
    <p className="rounded-xl bg-slate-800 px-3 py-2 text-center text-sm text-white" role="status">
      You're offline. You can browse loaded data, but saving needs internet.
    </p>
  )
}
