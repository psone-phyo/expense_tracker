import { useSyncExternalStore } from 'react'

// useSyncExternalStore = the React way to read a value that lives outside
// React (here: the browser's online/offline state) and re-render when it changes.

function subscribe(onChange: () => void) {
  window.addEventListener('online', onChange)
  window.addEventListener('offline', onChange)
  return () => {
    window.removeEventListener('online', onChange)
    window.removeEventListener('offline', onChange)
  }
}

export function useOnlineStatus(): boolean {
  return useSyncExternalStore(subscribe, () => navigator.onLine)
}
