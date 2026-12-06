-- =============================================================
-- 1. Tables
-- Rules that keep a later offline-sync upgrade easy:
--   * ids are UUIDs, so the app can create them on the device
--   * every row has updated_at (what changed since last sync?)
--   * rows are soft-deleted with deleted_at (deletes can sync too)
--   * money is stored as integers in the smallest currency unit
-- =============================================================

create table public.categories (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name        text not null check (char_length(trim(name)) between 1 and 40),
  -- default for new expenses in this category: 'need' (essential) or 'want' (removable)
  necessity   text not null default 'need' check (necessity in ('need', 'want')),
  color       text not null default '#64748b' check (color ~ '^#[0-9a-fA-F]{6}$'),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted_at  timestamptz
);

-- One active category per name per user (case-insensitive).
create unique index categories_user_name_key
  on public.categories (user_id, lower(name))
  where deleted_at is null;

create table public.expenses (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category_id   uuid not null references public.categories (id),
  amount        bigint not null check (amount > 0),
  spent_on      date not null default current_date,
  note          text check (char_length(note) <= 200),
  necessity     text not null check (necessity in ('need', 'want')),
  is_recurring  boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  deleted_at    timestamptz
);

-- Dashboard + history read "my expenses in this date range".
create index expenses_user_spent_on_idx
  on public.expenses (user_id, spent_on desc)
  where deleted_at is null;

-- For the future offline sync: "what changed since <timestamp>?"
create index expenses_user_updated_at_idx
  on public.expenses (user_id, updated_at);

create index expenses_category_id_idx on public.expenses (category_id);

-- Monthly spending limits per category (UI is a learning challenge).
create table public.budgets (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category_id   uuid not null references public.categories (id) on delete cascade,
  month         date not null check (extract(day from month) = 1),
  limit_amount  bigint not null check (limit_amount > 0),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  deleted_at    timestamptz,
  unique (user_id, category_id, month)
);

-- Keep updated_at correct on every UPDATE.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger categories_set_updated_at before update on public.categories
  for each row execute function public.set_updated_at();
create trigger expenses_set_updated_at before update on public.expenses
  for each row execute function public.set_updated_at();
create trigger budgets_set_updated_at before update on public.budgets
  for each row execute function public.set_updated_at();

grant select, insert, update, delete
  on public.categories, public.expenses, public.budgets
  to authenticated;
