# Expense Tracker

**Live:** https://expensetracker.pyaesone-phyo.com

A mobile-first **Progressive Web App** for tracking monthly spending. It answers two questions every month:

1. **Which expenses are biggest?** Categories ranked by amount, % share and change vs last month.
2. **What can I remove?** Every expense is tagged **need** (essential) or **want** (could cut), and recurring costs and subscriptions are projected over a year.

Built with **React + TypeScript + Vite**, **Tailwind CSS**, **Supabase** (Postgres + Auth) and **vite-plugin-pwa**. You can install it on an iPhone Home Screen or the macOS Dock with no App Store.

---

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [System design](#system-design)
- [User flow](#user-flow)
- [Database design](#database-design)
- [PWA workflow](#pwa-workflow)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Deploying](#deploying)
- [Installing on iPhone / Mac](#installing-on-iphone--mac)
- [Design decisions](#design-decisions)
- [Roadmap](#roadmap)
- [Learning](#learning)

---

## Features

| Area | What it does |
|---|---|
| **Quick add** | Big numeric amount field, tappable category grid, need/want toggle pre-filled from the category, date, note, "monthly / subscription" flag |
| **Dashboard** | Total spent and change vs last month · removable (wants) total · recurring cost per month and per year · plain-language insights · donut chart and ranked category list with % share and month-over-month change · needs vs wants bar with the 30% guideline · biggest expenses · subscriptions |
| **History** | Expenses for the month grouped by day, with search and a category filter. Tap a row to edit or delete it |
| **Categories** | 12 defaults created at sign-up. Add, rename, recolour, switch need/want, soft-delete |
| **Currencies** | **MMK** (whole kyat) and **SGD** (dollars and cents). Choose the active currency in Settings, and it syncs across devices. Each expense keeps its own currency, and the dashboard and history show one currency at a time, so amounts are never mixed. SGD gets the decimal keypad on iPhone |
| **Accounts** | Email + password sign-in through Supabase Auth. Each user sees only their own data (Row Level Security) |
| **PWA** | Installable, full-screen, opens without internet (cached app shell), iOS install hint, offline banner |

**Example insights:**
> Groceries is your biggest cost: $410.00 (33% of spending).
> Eating Out grew 45% vs last month (+$68.00).
> Wants are $380.00 (30%) of this month. This is the part you can cut.
> 2 subscriptions cost $31.96/month, which is $383.52 a year. Cancel the ones you don't use.

---

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Language | TypeScript | Catches mistakes in money and date logic at compile time |
| UI framework | React 19 + Vite | Fast dev server, simple single-page app, no server needed |
| Styling | Tailwind CSS v4 | Mobile-first utility classes, design tokens in CSS |
| Routing | React Router | Dashboard, history, add/edit and categories pages |
| Server state | TanStack Query | Caching, loading/error states, refetch after changes |
| Charts | Recharts | Donut chart for the category breakdown |
| Dates | date-fns | Month ranges, labels |
| Backend | Supabase | Hosted Postgres, auto-generated REST API, Auth, Row Level Security |
| PWA | vite-plugin-pwa (Workbox) | Generates the manifest and service worker |
| Tests | Vitest | Unit tests for analytics and money parsing |
| Hosting | Vercel (or any static host) | Free, HTTPS by default (required for PWAs) |

---

## System design

```mermaid
flowchart LR
    subgraph Device["📱 iPhone / 💻 Mac"]
        direction TB
        UI["React UI<br/>(pages + components)"]
        Hooks["Custom hooks<br/>useExpenses / useCategories"]
        RQ["TanStack Query<br/>in-memory cache"]
        API["api/*.ts<br/>Supabase queries"]
        Analytics["lib/analytics.ts<br/>pure functions"]
        SW["Service worker<br/>(Workbox precache)"]
        UI --> Hooks --> RQ --> API
        UI --> Analytics
    end

    subgraph Vercel["☁️ Vercel (static hosting)"]
        Static["index.html, JS, CSS,<br/>icons, manifest, sw.js"]
    end

    subgraph Supabase["🟢 Supabase"]
        Auth["Auth<br/>(email + password, JWT)"]
        REST["PostgREST API"]
        PG[("Postgres<br/>categories · expenses · budgets<br/>+ Row Level Security")]
        REST --> PG
        Auth -. "auth.uid() in policies" .-> PG
    end

    Static -- "first load / updates" --> SW
    SW -- "serves cached app shell" --> UI
    API -- "HTTPS + JWT" --> REST
    API -- "sign in / sign up" --> Auth
```

**How a request flows:**
1. The **service worker** serves the cached app files, so the app opens instantly, even offline.
2. A page calls a **custom hook** such as `useExpenses(from, to)`.
3. **TanStack Query** returns cached data if it's fresh. Otherwise it calls a function in `src/api/`.
4. The **Supabase client** sends an HTTPS request with the user's JWT to the auto-generated REST API.
5. **Postgres Row Level Security** checks `auth.uid() = user_id` and returns only that user's rows.
6. The dashboard passes the rows to **`lib/analytics.ts`** (pure functions) to calculate totals, rankings and insights on the device.

Analytics run on the client because personal finance data is small (a few thousand rows per year). Summing them takes milliseconds, and the same functions will work unchanged when offline storage is added.

---

## User flow

```mermaid
flowchart TD
    Start([Open app]) --> Configured{Supabase env<br/>configured?}
    Configured -- No --> Setup[Setup screen]
    Configured -- Yes --> Session{Logged in?}
    Session -- No --> Login[Login / Sign up]
    Login -- "sign up" --> Confirm[Confirm email] --> Login
    Login -- "sign in" --> Dash
    Session -- Yes --> Dash[Dashboard<br/>this month]

    Dash -- "tap +" --> Add[Add expense<br/>amount · category · need/want<br/>date · note · recurring]
    Add -- save --> Dash
    Dash -- "‹ ›" --> Month[Change month] --> Dash
    Dash --> Review{Review insights}
    Review -- "biggest category" --> History
    Review -- "wants / subscriptions" --> Cut[Decide what to cut<br/>next month]

    Dash -- "History tab" --> History[History<br/>grouped by day · search · filter]
    History -- "tap row" --> Edit[Edit / delete expense] --> History
    Dash -- "Categories tab" --> Cats[Manage categories<br/>add · rename · need/want · delete]
    Dash -- "⚙ header" --> Settings[Settings<br/>currency MMK / SGD · sign out]
```

**Monthly routine this app is built for:**

```mermaid
flowchart LR
    A[Log expenses<br/>daily, ~5 sec each] --> B[End of month:<br/>open dashboard]
    B --> C[Find biggest<br/>categories]
    C --> D[Check wants &<br/>subscriptions]
    D --> E[Cut / cap / cancel]
    E --> F[Compare next month<br/>vs last month]
    F --> A
```

---

## Database design

```mermaid
erDiagram
    AUTH_USERS ||--o{ CATEGORIES : owns
    AUTH_USERS ||--o{ EXPENSES : owns
    AUTH_USERS ||--o{ BUDGETS : owns
    CATEGORIES ||--o{ EXPENSES : classifies
    CATEGORIES ||--o{ BUDGETS : limits

    AUTH_USERS {
        uuid id PK
        text email
    }
    CATEGORIES {
        uuid id PK
        uuid user_id FK
        text name "unique per user (active rows)"
        text necessity "need | want (default for expenses)"
        text color "#RRGGBB"
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at "soft delete"
    }
    EXPENSES {
        uuid id PK "generated on the device"
        uuid user_id FK
        uuid category_id FK
        bigint amount "integer, smallest unit of currency, > 0"
        text currency "MMK | SGD (ISO 4217)"
        date spent_on
        text note "max 200 chars"
        text necessity "need | want"
        boolean is_recurring
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at "soft delete"
    }
    BUDGETS {
        uuid id PK
        uuid user_id FK
        uuid category_id FK
        date month "first day of month"
        bigint limit_amount
        text currency
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }
```

| Rule | Reason |
|---|---|
| **UUID ids created on the device** (`lib/id.ts`) | A row has its id before reaching the server. This makes retries safe and enables offline creation later |
| **`amount` is an integer** in the currency's smallest unit (MMK: kyat, SGD: cents) | Floats can't add money exactly (`0.1 + 0.2 ≠ 0.3`) |
| **`currency` stored on each expense** | An amount means nothing without its currency. Views filter by currency instead of adding MMK and SGD together |
| **`necessity` stored on each expense** | The category gives the default, but one Shopping item can be a need and another a want |
| **`updated_at` trigger** on every table | Lets a future offline sync ask "what changed since my last sync?" |
| **Soft delete (`deleted_at`)** | Deletes can be synced across devices, and old expenses keep their category name |
| **Row Level Security** on every table | The anon key is public, so policies make sure `user_id = auth.uid()`. Expense and budget writes must also reference one of the user's own categories |
| **Indexes** `(user_id, spent_on)` and `(user_id, updated_at)` | Fast month queries now, fast sync queries later |
| **Default categories trigger** | `on_auth_user_created` gives every new account 12 need/want-tagged categories |

The SQL is in [`supabase/migrations/`](supabase/migrations):
`…01_create_tables.sql` → `…02_row_level_security.sql` → `…03_default_categories.sql` → `…04_add_currency.sql`.

---

## PWA workflow

### Install and load

```mermaid
sequenceDiagram
    actor U as User
    participant S as Safari
    participant SW as Service worker
    participant C as Cache storage
    participant V as Vercel
    participant DB as Supabase

    U->>S: Open https://your-app.vercel.app
    S->>V: GET index.html, JS, CSS
    V-->>S: App files + manifest.webmanifest
    S->>SW: registerSW() installs sw.js
    SW->>V: Download every precache file
    SW->>C: Store app shell
    U->>S: Share → Add to Home Screen
    Note over U,S: Icon on Home Screen,<br/>opens full-screen (display: standalone)

    U->>SW: Later: tap the icon
    SW->>C: Look up index.html / assets
    C-->>U: App appears instantly (even offline)
    U->>DB: Load expenses (HTTPS + JWT)
    DB-->>U: Only this user's rows (RLS)
```

### Updates

```mermaid
sequenceDiagram
    participant Dev as Developer
    participant V as Vercel
    participant SW as Old service worker
    participant New as New service worker
    participant App as Open app

    Dev->>V: git push → new build (new file hashes)
    App->>V: Check sw.js (served with no-cache)
    V-->>App: sw.js changed
    App->>New: Install, precache new files
    New->>SW: skipWaiting (registerType: autoUpdate)
    New-->>App: Next load uses the new version
```

### What works offline in v1

| Works offline | Needs internet |
|---|---|
| Opening the app (cached shell) | Signing in |
| Viewing data already loaded in this session | Loading other months |
| Navigating between pages | Adding, editing or deleting expenses |

Full offline support (save while offline, sync later) is on the [roadmap](#roadmap). The schema already supports it (device UUIDs, `updated_at`, soft delete).

---

## Project structure

```
expense_tracker/
├── public/                    # favicon + PWA icons (copied as-is)
├── supabase/migrations/       # SQL: tables, RLS policies, default categories
├── src/
│   ├── api/                   # Supabase queries (no React here)
│   │   ├── categories.ts
│   │   └── expenses.ts
│   ├── auth/                  # AuthContext, AuthProvider, useAuth, RequireAuth guard
│   ├── components/
│   │   ├── dashboard/         # SummaryCards, Insights, CategoryBreakdown, NeedWantBar, TopExpenses
│   │   ├── Layout.tsx         # header + bottom tab bar + <Outlet/>
│   │   ├── MonthPicker.tsx
│   │   ├── InstallHint.tsx    # "Add to Home Screen" tip on iOS
│   │   ├── OfflineBanner.tsx
│   │   ├── icons.tsx
│   │   └── ui.tsx             # Button, Card, Field, Spinner, …
│   ├── hooks/                 # useExpenses, useCategories, useCurrency, useMonthParam, useOnlineStatus
│   ├── lib/
│   │   ├── analytics.ts       # breakdown, need/want split, insights (+ tests)
│   │   ├── money.ts           # currencies (MMK, SGD), integer money parse/format (+ tests)
│   │   ├── dates.ts           # month ranges and labels
│   │   ├── id.ts              # device-side UUIDs
│   │   ├── queryClient.ts
│   │   └── supabase.ts
│   ├── pages/                 # Dashboard, Transactions, ExpenseForm, Categories, Settings, Login, NotFound
│   ├── App.tsx                # routes
│   ├── main.tsx               # providers + service worker registration
│   └── types.ts
├── vite.config.ts             # React, Tailwind, PWA (manifest + Workbox)
├── deploy/nginx/             # container + host nginx configs (VPS)
├── Dockerfile                # build with Node, serve with nginx
├── docker-compose.yml        # VPS: app on 127.0.0.1:3002
├── vercel.json               # SPA rewrites, no-cache for sw.js
└── CHALLENGES.md              # hands-on React/PWA exercises
```

---

## Getting started

### Prerequisites
- Node.js 20+
- A free [Supabase](https://supabase.com) project

### 1. Install

```bash
git clone git@github.com:psone-phyo/expense_tracker.git
cd expense_tracker
npm install
```

### 2. Create the database

In the Supabase dashboard, open **SQL Editor** and run each file in [`supabase/migrations/`](supabase/migrations) **in order**:

1. `20261206000001_create_tables.sql`
2. `20261206000002_row_level_security.sql`
3. `20261206000003_default_categories.sql`
4. `20261206000004_add_currency.sql`

With the [Supabase CLI](https://supabase.com/docs/guides/cli) you can run `supabase link` followed by `supabase db push` instead.

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in the values from **Supabase → Project Settings → API**:

```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon or publishable key>
```

> Only use the **anon / publishable** key. Never put the `service_role` / secret key in a frontend app.

### 4. Set the auth redirect URL

In **Supabase → Authentication → URL Configuration**, set **Site URL** to `http://localhost:5173` while developing, and change it to your Vercel URL after deploying. Confirmation emails link back to this URL.

### 5. Run

```bash
npm run dev
```

| Script | What it does |
|---|---|
| `npm run dev` | Start the dev server at http://localhost:5173 |
| `npm run build` | Type-check and build to `dist/` (includes the service worker) |
| `npm run preview` | Serve the production build locally, to test the PWA |
| `npm test` | Run unit tests once |
| `npm run test:watch` | Re-run tests on every change |
| `npm run lint` | Lint with oxlint |

> The service worker is only generated by `npm run build`. Use `npm run build && npm run preview` to test install and offline behaviour.

---

## Deploying

### Option A: Docker on a VPS (behind the host's nginx)

```mermaid
flowchart LR
    Phone["📱 Browser"] -- "HTTPS :443" --> HostNginx["Host nginx<br/>+ Let's Encrypt (certbot)"]
    HostNginx -- "http://127.0.0.1:3002" --> Container["Docker: nginx<br/>serves dist/ (PWA)"]
    Phone -- "HTTPS + JWT" --> Supabase[("Supabase")]
```

The container only serves static files. The browser talks to Supabase directly, and the host's nginx terminates HTTPS. HTTPS is required for the service worker.

| File | Purpose |
|---|---|
| `Dockerfile` | Stage 1 builds with Node, stage 2 serves `dist/` with nginx |
| `deploy/nginx/container.conf` | SPA fallback, long cache for `/assets`, `no-cache` for `index.html`, `sw.js` and the manifest |
| `docker-compose.yml` | Builds with your Supabase values and publishes on `127.0.0.1:3002` only. Watchtower is told to ignore it |
| `deploy/nginx/expense-tracker.conf` | Host nginx site that proxies the domain to port 3002 |

**First deploy** (on the server):

```bash
git clone https://github.com/psone-phyo/expense_tracker.git ~/expense_tracker
cd ~/expense_tracker
cp .env.example .env    # then set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
docker compose up -d --build
curl -I http://127.0.0.1:3002   # expect 200

cp deploy/nginx/expense-tracker.conf /etc/nginx/sites-available/expense-tracker
ln -s /etc/nginx/sites-available/expense-tracker /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
certbot --nginx -d expensetracker.pyaesone-phyo.com
```

Before this, point a DNS **A record** for the domain at the server's IP. Then set the Supabase **Site URL** to `https://<your-domain>`.

**Update after pushing new code:**

```bash
cd ~/expense_tracker && git pull && docker compose up -d --build
```

The `VITE_` values are baked in at build time, so rebuild after changing `.env`.

### Option B: Vercel

1. On [vercel.com](https://vercel.com), choose **Add New → Project** and import the repo. Vercel detects Vite.
2. Add the environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Deploy, then set the Supabase **Site URL** to the Vercel URL.

`vercel.json` already rewrites page URLs to `index.html` and serves `sw.js` with `no-cache`.

---

## Installing on iPhone / Mac

**iPhone / iPad (Safari):** open the site → tap **Share** → **Add to Home Screen** → **Add**. It launches full-screen with its own icon.

**Mac (Safari, macOS Sonoma or later):** open the site → **File → Add to Dock**.

**Chrome / Edge (desktop or Android):** click the install icon in the address bar.

---

## Design decisions

- **Web PWA instead of a native app:** one codebase for iPhone and Mac, uses existing web skills, no App Store or $99 fee. It can be wrapped later with Capacitor if needed.
- **Email + password instead of magic links:** on iOS, a magic link opens Safari, which has separate storage from the Home Screen app, so the installed app would never receive the session.
- **Active currency stored in Supabase Auth user metadata:** it syncs between iPhone and Mac without an extra table. To add a currency, add one line to `CURRENCIES` in `src/lib/money.ts`.
- **Selected month stored in the URL (`?month=2026-12`):** it survives refreshes, and the Dashboard and History pages share it.
- **Analytics as pure functions:** easy to unit test and independent of where the data comes from (Supabase now, IndexedDB later).
- **No runtime caching of API calls in the service worker:** financial data should always be fresh and private, so only the app shell is cached.

---

## Roadmap

- [ ] Offline writes: Dexie (IndexedDB) local database + outbox sync to Supabase
- [ ] Budgets UI (table already exists) with over-budget warnings
- [ ] Income tracking and savings rate
- [ ] CSV import from bank statements
- [ ] Auto-categorise from note keywords
- [ ] Push notifications (iOS 16.4+, installed PWA) for budget alerts
- [ ] Daily spending chart and 6-month trend

---

## Learning

The code has short comments wherever a React or PWA concept first appears (`useState`, `useEffect`, context, custom hooks, `useMemo`, `useSyncExternalStore`, service worker and so on).

To learn by doing, work through **[CHALLENGES.md](CHALLENGES.md)**: small hands-on tasks on this app, each teaching one concept.
