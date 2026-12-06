import { useState } from 'react'
import { ShareIcon, XIcon } from './icons'

const DISMISS_KEY = 'install-hint-dismissed'

function isIos(): boolean {
  // iPadOS reports itself as a Mac, so also check for a touch screen.
  return (
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1)
  )
}

function isInstalled(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    // Older iOS Safari flag
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

/**
 * iPhone has no "Install" button for websites, so tell the user how:
 * Share → Add to Home Screen. Hidden once installed or dismissed.
 */
export function InstallHint() {
  const [visible, setVisible] = useState(
    () => isIos() && !isInstalled() && !localStorage.getItem(DISMISS_KEY),
  )
  if (!visible) return null

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, '1')
    setVisible(false)
  }

  return (
    <div className="flex items-start gap-3 rounded-2xl bg-brand-50 p-3 text-sm text-brand-700 ring-1 ring-brand-100">
      <ShareIcon className="mt-0.5 size-5 shrink-0" />
      <p className="flex-1">
        Install this app: tap <b>Share</b> in Safari, then <b>Add to Home Screen</b>.
      </p>
      <button type="button" onClick={dismiss} aria-label="Dismiss">
        <XIcon className="size-4" />
      </button>
    </div>
  )
}
