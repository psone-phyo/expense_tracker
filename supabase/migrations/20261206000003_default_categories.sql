-- =============================================================
-- 3. Default categories
-- Every new account starts with a useful set of categories,
-- each pre-tagged as a 'need' (essential) or 'want' (removable).
-- =============================================================

create or replace function public.create_default_categories(target_user uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.categories (user_id, name, necessity, color) values
    (target_user, 'Housing',        'need', '#6366f1'),
    (target_user, 'Groceries',      'need', '#10b981'),
    (target_user, 'Eating Out',     'want', '#f59e0b'),
    (target_user, 'Transport',      'need', '#3b82f6'),
    (target_user, 'Bills',          'need', '#8b5cf6'),
    (target_user, 'Phone & Internet','need', '#06b6d4'),
    (target_user, 'Health',         'need', '#ef4444'),
    (target_user, 'Education',      'need', '#14b8a6'),
    (target_user, 'Shopping',       'want', '#ec4899'),
    (target_user, 'Entertainment',  'want', '#f97316'),
    (target_user, 'Subscriptions',  'want', '#a855f7'),
    (target_user, 'Other',          'want', '#64748b')
  on conflict do nothing;
end;
$$;

-- Only the trigger below (running as the table owner) may call it.
revoke execute on function public.create_default_categories(uuid) from public, anon, authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.create_default_categories(new.id);
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill: accounts created before this migration ran.
select public.create_default_categories(u.id)
from auth.users u
where not exists (select 1 from public.categories c where c.user_id = u.id);
