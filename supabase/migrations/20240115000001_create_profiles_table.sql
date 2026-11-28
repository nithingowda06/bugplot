-- Create profiles table
-- This migration creates the profiles table that extends Supabase Auth users

create extension if not exists "uuid-ossp";

create table if not exists public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    full_name text,
    email text not null,
    avatar_url text,
    role text not null default 'user' check (role in ('user', 'admin', 'owner', 'viewer')),
    onboarding_completed boolean not null default false,
    account_status text not null default 'active' check (account_status in ('active', 'suspended', 'banned')),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    last_login_at timestamptz
);

-- Indexes
create index if not exists idx_profiles_email on public.profiles(email);
create index if not exists idx_profiles_account_status on public.profiles(account_status);
create index if not exists idx_profiles_role on public.profiles(role);

-- Updated timestamp trigger
create or replace function public.update_updated_at_column()
returns trigger as $$
begin
    new.updated_at = now();
    return new;
end;
$$ language plpgsql;

drop trigger if exists update_profiles_updated_at on public.profiles;
create trigger update_profiles_updated_at
    before update on public.profiles
    for each row
    execute function public.update_updated_at_column();

-- Row Level Security
alter table public.profiles enable row level security;

-- Policy: Users can read their own profile
create policy "Users can read own profile"
    on public.profiles
    for select
    using (auth.uid() = id);

-- Policy: Users can update their own profile (but not role, account_status, or onboarding_completed)
create policy "Users can update own profile"
    on public.profiles
    for update
    using (auth.uid() = id)
    with check (
        auth.uid() = id
        and role = (select role from public.profiles where id = auth.uid())
        and account_status = (select account_status from public.profiles where id = auth.uid())
        and onboarding_completed = (select onboarding_completed from public.profiles where id = auth.uid())
    );

-- Policy: Users cannot insert profiles directly (handled by trigger)
-- Profile creation is handled by the database trigger after auth.users insert

-- Policy: Users cannot delete profiles
-- No delete policy = no deletes allowed for regular users

-- Function to handle new user registration
create or replace function public.handle_new_user()
returns trigger as $$
begin
    insert into public.profiles (id, email, full_name, avatar_url, role, onboarding_completed, account_status)
    values (
        new.id,
        new.email,
        new.raw_user_meta_data->>'full_name',
        new.raw_user_meta_data->>'avatar_url',
        'user',
        false,
        'active'
    )
    on conflict (id) do nothing;
    return new;
end;
$$ language plpgsql security definer;

-- Trigger to create profile on user signup
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
    after insert on auth.users
    for each row
    execute function public.handle_new_user();

-- Grant permissions
grant select, update on public.profiles to authenticated;
grant usage on schema public to authenticated;