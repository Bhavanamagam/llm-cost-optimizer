-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run.
-- It makes the table that stores shared reports.

create table if not exists public.reports (
  id text primary key,
  created_at timestamptz not null default now(),
  lines jsonb not null,
  current_monthly numeric not null,
  optimised_monthly numeric not null,
  annual_savings numeric not null
);

-- Nobody can read or write this table from a browser.
-- Only our server can, using the secret key.
alter table public.reports enable row level security;

-- Our server uses the service_role. Give it access explicitly,
-- because "grant access to new tables automatically" was left off.
grant select, insert on public.reports to service_role;