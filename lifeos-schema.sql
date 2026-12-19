create table public.lifeos_workspaces (
 user_id uuid primary key references auth.users(id) on delete cascade,
 content jsonb not null default '{}'::jsonb,
 updated_at timestamptz not null default now()
);
alter table public.lifeos_workspaces enable row level security;
revoke all on public.lifeos_workspaces from anon;
grant select, insert, update, delete on public.lifeos_workspaces to authenticated;
create policy "Own workspace read" on public.lifeos_workspaces for select to authenticated using ((select auth.uid()) = user_id);
create policy "Own workspace insert" on public.lifeos_workspaces for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Own workspace update" on public.lifeos_workspaces for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Own workspace delete" on public.lifeos_workspaces for delete to authenticated using ((select auth.uid()) = user_id);
