import { Link, NavLink, Outlet } from 'react-router'
import { useCurrency } from '../hooks/useCurrency'
import { InstallHint } from './InstallHint'
import { OfflineBanner } from './OfflineBanner'
import { GearIcon, HomeIcon, ListIcon, PlusIcon, TagIcon } from './icons'

const tabs = [
  { to: '/', label: 'Home', icon: HomeIcon, end: true },
  { to: '/transactions', label: 'History', icon: ListIcon, end: false },
  { to: '/categories', label: 'Categories', icon: TagIcon, end: false },
]

/**
 * The frame around every signed-in page: header on top, bottom tab bar,
 * and <Outlet /> in the middle where the current page renders.
 */
export function Layout() {
  const { currency } = useCurrency()

  return (
    <div className="mx-auto min-h-screen max-w-2xl pb-[calc(5.5rem+env(safe-area-inset-bottom))]">
      <header className="sticky top-0 z-10 flex items-center justify-between bg-slate-50/90 px-4 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-3 backdrop-blur">
        <div className="flex items-center gap-2">
          <img src="/favicon.svg" alt="" className="size-7" />
          <span className="font-bold">Expenses</span>
        </div>
        <Link
          to="/settings"
          className="flex items-center gap-1.5 rounded-xl px-2 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
          aria-label={`Settings (currency: ${currency})`}
        >
          <span className="rounded-md bg-slate-200/70 px-1.5 py-0.5 text-xs">{currency}</span>
          <GearIcon className="size-5" />
        </Link>
      </header>

      <main className="space-y-4 px-4">
        <OfflineBanner />
        <InstallHint />
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto grid max-w-2xl grid-cols-4">
          {tabs.slice(0, 2).map((tab) => (
            <Tab key={tab.to} {...tab} />
          ))}
          <NavLink
            to="/add"
            className="flex flex-col items-center gap-1 py-2 text-xs font-medium text-brand-700"
          >
            <span className="grid size-9 place-items-center rounded-full bg-brand-600 text-white shadow">
              <PlusIcon />
            </span>
            Add
          </NavLink>
          <Tab {...tabs[2]} />
        </div>
      </nav>
    </div>
  )
}

function Tab({ to, label, icon: Icon, end }: (typeof tabs)[number]) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex flex-col items-center justify-end gap-1 py-2 text-xs font-medium ${
          isActive ? 'text-brand-700' : 'text-slate-500'
        }`
      }
    >
      <Icon className="size-6" />
      {label}
    </NavLink>
  )
}
