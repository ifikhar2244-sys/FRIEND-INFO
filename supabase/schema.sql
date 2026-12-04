-- Friend Info starter database schema
-- Run this entire file in Supabase Dashboard > SQL Editor.
-- The public videos bucket is used for playback. Configure file-size limits in Storage settings.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text not null default 'Friend',
  bio text not null default '',
  avatar_url text,
  is_private boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  caption text not null default '',
  video_url text not null,
  thumbnail_url text,
  storage_path text,
  visibility text not null default 'public' check (visibility in ('public','followers','private')),
  created_at timestamptz not null default now()
);

create table if not exists public.likes (
  user_id uuid not null references public.profiles(id) on delete cascade,
  video_id uuid not null references public.videos(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, video_id)
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  video_id uuid not null references public.videos(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);

create table if not exists public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

create table if not exists public.bookmarks (
  user_id uuid not null references public.profiles(id) on delete cascade,
  video_id uuid not null references public.videos(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, video_id)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  kind text not null check (kind in ('like','comment','follow')),
  video_id uuid references public.videos(id) on delete cascade,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  video_id uuid references public.videos(id) on delete cascade,
  reported_user_id uuid references public.profiles(id) on delete cascade,
  reason text not null,
  details text not null default '',
  status text not null default 'pending' check (status in ('pending','reviewed','dismissed','actioned')),
  created_at timestamptz not null default now()
);

create index if not exists videos_created_at_idx on public.videos(created_at desc);
create index if not exists videos_user_id_idx on public.videos(user_id);
create index if not exists comments_video_id_idx on public.comments(video_id, created_at);
create index if not exists notifications_recipient_idx on public.notifications(recipient_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.videos enable row level security;
alter table public.likes enable row level security;
alter table public.comments enable row level security;
alter table public.follows enable row level security;
alter table public.bookmarks enable row level security;
alter table public.notifications enable row level security;
alter table public.reports enable row level security;

-- Profiles: public read, owner write
create policy "Profiles are viewable" on public.profiles for select using (true);
create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- Public videos can be viewed; owners manage their own posts.
create policy "Public videos viewable" on public.videos for select using (visibility = 'public' or auth.uid() = user_id);
create policy "Users create own videos" on public.videos for insert with check (auth.uid() = user_id);
create policy "Owners update own videos" on public.videos for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Owners delete own videos" on public.videos for delete using (auth.uid() = user_id);

-- Engagement data
create policy "Likes viewable" on public.likes for select using (true);
create policy "Users like as self" on public.likes for insert with check (auth.uid() = user_id);
create policy "Users unlike as self" on public.likes for delete using (auth.uid() = user_id);

create policy "Comments viewable" on public.comments for select using (true);
create policy "Users comment as self" on public.comments for insert with check (auth.uid() = user_id);
create policy "Users delete own comments" on public.comments for delete using (auth.uid() = user_id);

create policy "Follows viewable" on public.follows for select using (true);
create policy "Users follow as self" on public.follows for insert with check (auth.uid() = follower_id);
create policy "Users unfollow as self" on public.follows for delete using (auth.uid() = follower_id);

create policy "Bookmarks private to owner" on public.bookmarks for select using (auth.uid() = user_id);
create policy "Users bookmark as self" on public.bookmarks for insert with check (auth.uid() = user_id);
create policy "Users remove own bookmarks" on public.bookmarks for delete using (auth.uid() = user_id);

create policy "Notifications private to recipient" on public.notifications for select using (auth.uid() = recipient_id);
create policy "Recipients mark notifications read" on public.notifications for update using (auth.uid() = recipient_id) with check (auth.uid() = recipient_id);

create policy "Users submit reports" on public.reports for insert with check (auth.uid() = reporter_id);
create policy "Users view own reports" on public.reports for select using (auth.uid() = reporter_id);

-- Storage bucket: create a public bucket named videos in Storage UI, or uncomment below.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('videos', 'videos', true, 104857600, array['video/mp4','video/webm','video/quicktime','video/x-m4v'])
on conflict (id) do nothing;

create policy "Anyone can view public videos" on storage.objects
for select using (bucket_id = 'videos');

create policy "Authenticated users upload own video files" on storage.objects
for insert to authenticated
with check (bucket_id = 'videos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users delete own video files" on storage.objects
for delete to authenticated
using (bucket_id = 'videos' and (storage.foldername(name))[1] = auth.uid()::text);

-- Note: for production, add server-side triggers for notifications, moderation,
-- counters, private-account follower checks, video transcoding and abuse prevention.
