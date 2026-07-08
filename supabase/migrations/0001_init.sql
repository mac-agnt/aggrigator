-- keyos initial schema
-- Single-tenant for now: no user_id columns yet. When auth lands, add
-- user_id uuid references auth.users and replace the permissive policies below.

create table if not exists shipments (
  id text primary key,
  name text not null default '',
  to_addr text not null default '',
  eircode text not null default '',
  carrier text not null default '',
  service text not null default '',
  status text not null default 'booked',
  cost numeric(10,2) not null default 0,
  financed boolean not null default false,
  date text not null default '',
  eta text not null default '',
  weight text not null default '',
  transit_days integer,
  last_scan text,
  delivered_date text,
  pod text,
  created_at timestamptz not null default now()
);

create table if not exists contacts (
  id text primary key,
  name text not null,
  to_addr text not null default '',
  eircode text not null default '',
  carrier text not null default '',
  mono text not null default '',
  email text not null default '',
  phone text not null default '',
  tag text not null default 'Customer',
  shipments integer not null default 0,
  total_spent numeric(10,2) not null default 0,
  last_shipped text not null default '',
  favorite boolean not null default false,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists payment_methods (
  id text primary key,
  kind text not null,
  brand text not null,
  detail text not null,
  sub text not null default '',
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

-- Singleton row (id = 1) holding account details, preferences,
-- carrier/marketplace connection toggles, and statement state.
create table if not exists profile (
  id integer primary key default 1 check (id = 1),
  account jsonb not null default '{}'::jsonb,
  prefs jsonb not null default '{}'::jsonb,
  conn jsonb not null default '{}'::jsonb,
  statement_paid boolean not null default false,
  updated_at timestamptz not null default now()
);

-- RLS: permissive anon access while the app has no auth.
-- TODO tighten to per-user policies once Supabase Auth is wired in.
alter table shipments enable row level security;
alter table contacts enable row level security;
alter table payment_methods enable row level security;
alter table profile enable row level security;

create policy "anon full access" on shipments for all using (true) with check (true);
create policy "anon full access" on contacts for all using (true) with check (true);
create policy "anon full access" on payment_methods for all using (true) with check (true);
create policy "anon full access" on profile for all using (true) with check (true);
