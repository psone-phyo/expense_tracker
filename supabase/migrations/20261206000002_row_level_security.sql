-- =============================================================
-- 2. Row Level Security
-- The anon key ships inside the web app, so anyone can call the API.
-- These policies make sure every user can only touch their own rows.
-- (select auth.uid()) is wrapped so Postgres evaluates it once per query.
-- =============================================================

alter table public.categories enable row level security;
alter table public.expenses   enable row level security;
alter table public.budgets    enable row level security;

-- categories ---------------------------------------------------
create policy "categories: select own" on public.categories
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "categories: insert own" on public.categories
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "categories: update own" on public.categories
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "categories: delete own" on public.categories
  for delete to authenticated using ((select auth.uid()) = user_id);

-- expenses -----------------------------------------------------
-- Writes must also point at one of the user's own categories.
create policy "expenses: select own" on public.expenses
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "expenses: insert own" on public.expenses
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.categories c
      where c.id = category_id and c.user_id = (select auth.uid())
    )
  );
create policy "expenses: update own" on public.expenses
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.categories c
      where c.id = category_id and c.user_id = (select auth.uid())
    )
  );
create policy "expenses: delete own" on public.expenses
  for delete to authenticated using ((select auth.uid()) = user_id);

-- budgets ------------------------------------------------------
create policy "budgets: select own" on public.budgets
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "budgets: insert own" on public.budgets
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.categories c
      where c.id = category_id and c.user_id = (select auth.uid())
    )
  );
create policy "budgets: update own" on public.budgets
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "budgets: delete own" on public.budgets
  for delete to authenticated using ((select auth.uid()) = user_id);
