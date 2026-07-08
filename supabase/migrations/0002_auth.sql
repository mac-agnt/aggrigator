-- Multi-user: every row belongs to a user, enforced by RLS.
-- Demo rows from 0001 are wiped — each new user gets their own seed
-- data on first login (handled client-side, same as before).

truncate shipments, contacts, payment_methods, profile;

alter table shipments add column user_id uuid not null default auth.uid() references auth.users(id) on delete cascade;
alter table shipments drop constraint shipments_pkey;
alter table shipments add primary key (user_id, id);

alter table contacts add column user_id uuid not null default auth.uid() references auth.users(id) on delete cascade;
alter table contacts drop constraint contacts_pkey;
alter table contacts add primary key (user_id, id);

alter table payment_methods add column user_id uuid not null default auth.uid() references auth.users(id) on delete cascade;
alter table payment_methods drop constraint payment_methods_pkey;
alter table payment_methods add primary key (user_id, id);

-- The singleton profile row becomes one row per user.
drop table profile;
create table profiles (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  account jsonb not null default '{}'::jsonb,
  prefs jsonb not null default '{}'::jsonb,
  conn jsonb not null default '{}'::jsonb,
  statement_paid boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table profiles enable row level security;

drop policy "anon full access" on shipments;
drop policy "anon full access" on contacts;
drop policy "anon full access" on payment_methods;

create policy "own rows" on shipments for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows" on contacts for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows" on payment_methods for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows" on profiles for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
