-- ============================================================================
--  SF Familia 2026/27 · Pasaporte compartido + Maletas por pareja (Supabase)
--  Seguro de correr en cualquier proyecto existente de Supabase (idempotente).
-- ============================================================================

create table if not exists public.sf_familia_marks (
  room text not null check (room ~ '^[a-zA-Z0-9_-]{6,40}$'),
  scope text not null check (scope in ('visited', 'checklist:pilar-rolando', 'checklist:julio-anamaria')),
  item_key text not null check (length(item_key) between 2 and 32),
  updated_at timestamptz not null default now(),
  primary key (room, scope, item_key)
);

alter table public.sf_familia_marks enable row level security;

drop policy if exists "sf_familia_select" on public.sf_familia_marks;
create policy "sf_familia_select" on public.sf_familia_marks
  for select to anon using (true);

drop policy if exists "sf_familia_insert" on public.sf_familia_marks;
create policy "sf_familia_insert" on public.sf_familia_marks
  for insert to anon with check (
    room ~ '^[a-zA-Z0-9_-]{6,40}$'
    and scope in ('visited', 'checklist:pilar-rolando', 'checklist:julio-anamaria')
    and length(item_key) between 2 and 32
  );

drop policy if exists "sf_familia_update" on public.sf_familia_marks;
create policy "sf_familia_update" on public.sf_familia_marks
  for update to anon using (true) with check (
    room ~ '^[a-zA-Z0-9_-]{6,40}$'
    and scope in ('visited', 'checklist:pilar-rolando', 'checklist:julio-anamaria')
    and length(item_key) between 2 and 32
  );

drop policy if exists "sf_familia_delete" on public.sf_familia_marks;
create policy "sf_familia_delete" on public.sf_familia_marks
  for delete to anon using (
    room ~ '^[a-zA-Z0-9_-]{6,40}$'
    and scope in ('visited', 'checklist:pilar-rolando', 'checklist:julio-anamaria')
  );

do $$
begin
  alter publication supabase_realtime add table public.sf_familia_marks;
exception when duplicate_object then
  null;
end $$;
