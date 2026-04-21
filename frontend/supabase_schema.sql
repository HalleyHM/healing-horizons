-- ============================================================
-- Healing Horizons — Supabase Database Schema
-- Run this in the Supabase SQL Editor to set up all tables.
-- ============================================================

-- 1. Profiles (extends Supabase auth.users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  display_name text not null default 'Healer',
  avatar_url text,
  pet_species text,
  equipped_items text[] default '{}',
  xp integer default 0,
  level integer default 1,
  streak integer default 0,
  title text,
  created_at timestamptz default now()
);

-- RLS: users can read all profiles but only update their own
alter table public.profiles enable row level security;
create policy "Public profiles are viewable by everyone"
  on public.profiles for select using (true);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);

-- Auto-create profile on signup via trigger
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', 'Healer'));
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- 2. Soul Garden Posts
create table if not exists public.posts (
  id bigint generated always as identity primary key,
  author_id uuid references public.profiles(id) on delete cascade,
  author_name text not null default 'Anonymous',
  title text not null,
  content text not null,
  likes integer default 0,
  created_at timestamptz default now()
);

alter table public.posts enable row level security;
create policy "Posts are viewable by everyone"
  on public.posts for select using (true);
create policy "Authenticated users can create posts"
  on public.posts for insert with check (auth.role() = 'authenticated');
create policy "Users can update own posts"
  on public.posts for update using (auth.uid() = author_id);


-- 3. Comments
create table if not exists public.comments (
  id bigint generated always as identity primary key,
  post_id bigint references public.posts(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete cascade,
  author_name text not null,
  text text not null,
  created_at timestamptz default now()
);

alter table public.comments enable row level security;
create policy "Comments are viewable by everyone"
  on public.comments for select using (true);
create policy "Authenticated users can create comments"
  on public.comments for insert with check (auth.role() = 'authenticated');


-- 4. Meditation Sessions (for tracking XP and group presence)
create table if not exists public.meditation_sessions (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  duration_seconds integer not null,
  xp_earned integer default 0,
  completed_at timestamptz default now()
);

alter table public.meditation_sessions enable row level security;
create policy "Users can read own sessions"
  on public.meditation_sessions for select using (auth.uid() = user_id);
create policy "Users can insert own sessions"
  on public.meditation_sessions for insert with check (auth.uid() = user_id);


-- 5. Like tracking (prevent double-likes)
create table if not exists public.post_likes (
  user_id uuid references public.profiles(id) on delete cascade,
  post_id bigint references public.posts(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (user_id, post_id)
);

alter table public.post_likes enable row level security;
create policy "Likes are viewable by everyone"
  on public.post_likes for select using (true);
create policy "Authenticated users can like"
  on public.post_likes for insert with check (auth.role() = 'authenticated');
create policy "Users can unlike"
  on public.post_likes for delete using (auth.uid() = user_id);


-- 6. Increment likes RPC (atomic)
create or replace function public.increment_post_likes(target_post_id bigint)
returns void as $$
begin
  update public.posts set likes = likes + 1 where id = target_post_id;
end;
$$ language plpgsql security definer;
