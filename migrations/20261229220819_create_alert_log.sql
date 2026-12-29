-- One row per alert sent through Tahadhari's own SMS sender. The server
-- counts a person's rows of the last 24 hours to cap sending; a person can
-- add and read their own rows but never change or delete them.
create table public.alert_log (
  id bigint generated always as identity primary key,
  owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  kind text not null check (kind in ('leaving', 'arrived')),
  recipients smallint not null check (recipients between 1 and 5),
  created_at timestamptz not null default now()
);
create index alert_log_owner_idx on public.alert_log (owner_id, created_at);
alter table public.alert_log enable row level security;
create policy "own_select" on public.alert_log for select to authenticated using ((select auth.uid()) = owner_id);
create policy "own_insert" on public.alert_log for insert to authenticated with check ((select auth.uid()) = owner_id);
grant select, insert on public.alert_log to authenticated;
