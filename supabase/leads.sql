-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run.
-- It makes the table that stores emails saved next to a report.
-- Run reports.sql FIRST, because this table points at it.

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null,
  report_id text not null references public.reports(id) on delete cascade,
  company text,
  role text,
  spend_band text,
  wants_call boolean not null default false,
  unique (email, report_id)
);

-- Nobody can read or write this table from a browser. Only our server can.
alter table public.leads enable row level security;
grant select, insert on public.leads to service_role;
