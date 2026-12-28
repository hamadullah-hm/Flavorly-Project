-- ============================================================================
-- Flavorly — Supabase Database Schema & Row Level Security (RLS)
-- Run this entire script once in your Supabase Dashboard -> SQL Editor.
-- ============================================================================

-- 1. Profiles table (linked 1:1 to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Flavorly Cook',
  email text,
  bio text default '',
  avatar_url text default '',
  dietary_preference text default 'Balanced',
  weekly_reminder boolean default true,
  metric_units boolean default false,
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Auto-create profile when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Favorites table
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recipe_id text not null,
  created_at timestamptz default now(),
  unique (user_id, recipe_id)
);

alter table public.favorites enable row level security;

create policy "Users can view own favorites"
  on public.favorites for select
  using (auth.uid() = user_id);

create policy "Users can insert own favorites"
  on public.favorites for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own favorites"
  on public.favorites for delete
  using (auth.uid() = user_id);

-- 3. Meal Plans table
create table if not exists public.meal_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  day_of_week text not null check (day_of_week in ('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday')),
  meal_type text not null check (meal_type in ('Breakfast','Lunch','Dinner')),
  recipe_id text not null,
  updated_at timestamptz default now(),
  unique (user_id, day_of_week, meal_type)
);

alter table public.meal_plans enable row level security;

create policy "Users can view own meal plans"
  on public.meal_plans for select
  using (auth.uid() = user_id);

create policy "Users can insert own meal plans"
  on public.meal_plans for insert
  with check (auth.uid() = user_id);

create policy "Users can update own meal plans"
  on public.meal_plans for update
  using (auth.uid() = user_id);

create policy "Users can delete own meal plans"
  on public.meal_plans for delete
  using (auth.uid() = user_id);

-- 4. Shopping List Items table
create table if not exists public.shopping_list_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  quantity text not null default '1',
  category text not null default 'Others',
  checked boolean not null default false,
  created_at timestamptz default now()
);

alter table public.shopping_list_items enable row level security;

create policy "Users can view own shopping items"
  on public.shopping_list_items for select
  using (auth.uid() = user_id);

create policy "Users can insert own shopping items"
  on public.shopping_list_items for insert
  with check (auth.uid() = user_id);

create policy "Users can update own shopping items"
  on public.shopping_list_items for update
  using (auth.uid() = user_id);

create policy "Users can delete own shopping items"
  on public.shopping_list_items for delete
  using (auth.uid() = user_id);

-- 5. Activity Logs table
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  text text not null,
  created_at timestamptz default now()
);

alter table public.activity_logs enable row level security;

create policy "Users can view own activity logs"
  on public.activity_logs for select
  using (auth.uid() = user_id);

create policy "Users can insert own activity logs"
  on public.activity_logs for insert
  with check (auth.uid() = user_id);

-- 6. Role permissions (required for API access with RLS enforced)
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant select, insert, update, delete on public.profiles, public.favorites, public.meal_plans, public.shopping_list_items, public.activity_logs to authenticated;
grant usage, select on all sequences in schema public to authenticated, service_role;
