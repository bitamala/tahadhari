-- Copies of a family's papers, for people who chose to open an account.
-- "data" is an image encrypted in the browser with a key made from the
-- person's passcode: the database only ever holds unreadable bytes.
create table public.papers (
  id bigint generated always as identity primary key,
  owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  kind text not null check (char_length(kind) <= 20),
  added bigint not null,
  iv text not null check (char_length(iv) <= 32),
  data text not null check (char_length(data) <= 3000000),
  created_at timestamptz not null default now()
);
create index papers_owner_id_idx on public.papers (owner_id);
alter table public.papers enable row level security;
create policy "own_select" on public.papers for select to authenticated using ((select auth.uid()) = owner_id);
create policy "own_insert" on public.papers for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "own_delete" on public.papers for delete to authenticated using ((select auth.uid()) = owner_id);
grant select, insert, delete on public.papers to authenticated;
