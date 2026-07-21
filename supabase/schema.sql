-- Biryani Bites shared-test database schema.
-- Run this entire file in Supabase: SQL Editor -> New query -> Run.

create table if not exists public.orders (
  id text primary key,
  status text not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);

create table if not exists public.specials (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.orders enable row level security;
alter table public.specials enable row level security;

-- Public policies are intentional for the testing phase only.
-- Before launch, add restaurant-admin authentication and customer order access rules.
drop policy if exists "Public test orders read" on public.orders;
drop policy if exists "Public test orders insert" on public.orders;
drop policy if exists "Public test orders update" on public.orders;
create policy "Public test orders read" on public.orders for select using (true);
create policy "Public test orders insert" on public.orders for insert with check (true);
create policy "Public test orders update" on public.orders for update using (true) with check (true);

drop policy if exists "Public test specials read" on public.specials;
drop policy if exists "Public test specials write" on public.specials;
create policy "Public test specials read" on public.specials for select using (true);
create policy "Public test specials write" on public.specials for all using (true) with check (true);
