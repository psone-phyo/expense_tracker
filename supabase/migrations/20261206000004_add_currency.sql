-- =============================================================
-- 4. Currency per row
-- Amounts are integers in each currency's smallest unit
-- (MMK: whole kyat, SGD: cents), so every row must say which
-- currency it is in. Existing rows were entered in MMK.
-- =============================================================

alter table public.expenses
  add column currency text not null default 'MMK'
  check (currency ~ '^[A-Z]{3}$');

alter table public.budgets
  add column currency text not null default 'MMK'
  check (currency ~ '^[A-Z]{3}$');

-- One budget per category, month AND currency.
alter table public.budgets drop constraint budgets_user_id_category_id_month_key;
alter table public.budgets
  add constraint budgets_user_id_category_id_month_currency_key
  unique (user_id, category_id, month, currency);

-- The dashboard now asks for "my SGD expenses in this date range".
drop index if exists public.expenses_user_spent_on_idx;
create index expenses_user_currency_spent_on_idx
  on public.expenses (user_id, currency, spent_on desc)
  where deleted_at is null;
