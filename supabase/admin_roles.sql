-- Friend Info secure role foundation
-- Run after the original schema.sql in Supabase SQL Editor.
-- Roles are NOT editable by normal users from the browser.

create table if not exists public.app_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('master_admin','admin')),
  granted_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

alter table public.app_roles enable row level security;

-- A signed-in user can see only their own role.
drop policy if exists "Users can read own app role" on public.app_roles;
create policy "Users can read own app role"
on public.app_roles for select to authenticated
using (auth.uid() = user_id);

-- Deliberately no INSERT, UPDATE or DELETE policies.
-- Role changes are performed only by the trusted Edge Function below.

create or replace function public.my_app_role()
returns text
language sql
security definer
set search_path = public
stable
as $$
  select role from public.app_roles where user_id = auth.uid()
$$;

revoke all on function public.my_app_role() from public;
grant execute on function public.my_app_role() to authenticated;

-- ONE-TIME OWNER SETUP:
-- 1) Create your own Friend Info account through the app.
-- 2) In Supabase Dashboard > Authentication > Users, copy YOUR user UUID.
-- 3) Replace YOUR_AUTH_USER_UUID below with that UUID, then run this INSERT once.
-- Never give this SQL to ordinary users. Do not insert a password here.
-- insert into public.app_roles(user_id, role)
-- values ('YOUR_AUTH_USER_UUID', 'master_admin')
-- on conflict (user_id) do update set role = 'master_admin';
