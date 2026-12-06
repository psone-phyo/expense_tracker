# Challenges: learn React and PWAs by changing this app

Short tasks on your own app. Each one takes **15–60 minutes**, changes something you can **see on your phone**, and teaches **one concept**.

How to work:
1. Run `npm run dev` and open the page you're changing.
2. Open the file listed under **Start in** and read the comments there.
3. Build it. Get stuck for more than 20 minutes? Ask for a hint, not the full answer.
4. Tick the box and commit: `git commit -m "feat: <what you built>"`.

---

## Level 1: JSX and components

- [ ] **1. Make it yours**
  Change the brand colour and the dashboard card text.
  *Start in:* `src/index.css` (`@theme`), `src/components/dashboard/SummaryCards.tsx`
  *Learn:* JSX, Tailwind classes, design tokens

- [ ] **2. Average per day card**
  Add a card to the dashboard: "Average per day: MMK 41,000".
  *Start in:* `src/pages/DashboardPage.tsx` → pass a new prop to `SummaryCards`
  *Learn:* props, derived values (calculate from data and don't store it in state)

- [ ] **3. Empty-state illustration**
  Give `EmptyState` an optional `icon` prop and show an icon on the history page.
  *Start in:* `src/components/ui.tsx`
  *Learn:* optional props, `ReactNode`, composition

## Level 2: state and events

- [ ] **4. Quick date buttons**
  Add **Today** and **Yesterday** buttons above the date input on the add form.
  *Start in:* `src/pages/ExpenseFormPage.tsx` (`spentOn` state)
  *Learn:* `useState`, event handlers, `date-fns` (`subDays`)

- [ ] **5. Remember the last category**
  When adding a new expense, pre-select the category used last time.
  *Start in:* `ExpenseFormPage.tsx` → save to `localStorage` after a successful add, read it in the initial `useState`
  *Learn:* lazy initial state `useState(() => …)`, localStorage

- [ ] **6. A nicer delete dialog**
  Replace `window.confirm()` with your own `<ConfirmDialog>` component.
  *Start in:* new file `src/components/ConfirmDialog.tsx`
  *Learn:* conditional rendering, lifting state up, passing callbacks as props

- [ ] **7. Sort the history**
  Add a "Newest / Biggest" toggle on the history page.
  *Start in:* `src/pages/TransactionsPage.tsx`
  *Learn:* `useMemo`, sorting without changing the original array

## Level 3: data and routing

- [ ] **8. Daily spending chart**
  Add a bar chart of spending per day under the summary cards.
  *Start in:* add `dailyTotals()` to `src/lib/analytics.ts` **with a test** in `analytics.test.ts`, then make a `DailyChart` component using Recharts `BarChart`
  *Learn:* pure functions, unit testing, charts

- [ ] **9. Subscriptions page**
  New route `/subscriptions` listing every recurring expense with its yearly cost and a link to edit it.
  *Start in:* `src/App.tsx` (add a `<Route>`), new `src/pages/SubscriptionsPage.tsx`, reuse `recurringSummary()`
  *Learn:* routing, reusing hooks and pure functions

- [ ] **10. Budgets**
  The `budgets` table already exists. Let users set a monthly limit per category and show "used 80%" bars on the dashboard.
  *Start in:* `src/api/budgets.ts` + `src/hooks/useBudgets.ts` (copy the pattern from categories)
  *Learn:* the full data flow: SQL table → API function → React Query hook → UI

## Level 4: PWA

- [ ] **11. Rename the installed app**
  Change the Home Screen name and theme colour, rebuild, and reinstall on your iPhone.
  *Start in:* `vite.config.ts` → `manifest`, `index.html` (`apple-mobile-web-app-title`)
  *Learn:* what the web app manifest controls

- [ ] **12. See the service worker**
  Run `npm run build && npm run preview`, open DevTools → Application → Service Workers and Cache Storage. Tick "Offline" and reload. What still works?
  *Learn:* precaching, how the app opens offline

- [ ] **13. "New version available" prompt**
  Switch `registerType` to `'prompt'` and show a banner with a **Reload** button when an update is ready.
  *Start in:* `src/main.tsx`, use `useRegisterSW` from `virtual:pwa-register/react`
  *Learn:* service worker lifecycle (install → waiting → activate)

- [ ] **14. Offline expense saving (boss level)**
  Save expenses to IndexedDB with Dexie when offline and sync them to Supabase when back online.
  *Start in:* `npm i dexie`, new `src/lib/localDb.ts` and `src/lib/sync.ts`. The schema is ready: device UUIDs, `updated_at` and `deleted_at`.
  *Learn:* local-first apps, outbox pattern, `online` / `visibilitychange` events

---

### Concepts checklist

When you finish, you'll have used each of these in real code:

`JSX` · `props` · `useState` · `useEffect` · `useMemo` · `useContext` · custom hooks · `useSyncExternalStore` · React Router · TanStack Query · forms · unit tests · Supabase + RLS · web app manifest · service worker · IndexedDB
