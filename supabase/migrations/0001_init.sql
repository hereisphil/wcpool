-- World Cup 2026 Pool — full schema, RLS, triggers, and leaderboard view.
-- Apply with the Supabase CLI (`supabase db push`) or paste into the SQL editor.

-- ============================================================================
-- TABLES
-- ============================================================================

-- PROFILES — one row per auth user
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Player',
  avatar_url text,
  favorite_teams text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- MATCHES — World Cup fixtures (written only by the service role)
create table public.matches (
  id bigint generated always as identity primary key,
  api_fixture_id bigint unique,
  home_team text not null,
  away_team text not null,
  home_flag text,
  away_flag text,
  kickoff_time timestamptz not null,
  home_score int,
  away_score int,
  status text not null default 'scheduled' check (status in ('scheduled','live','finished')),
  stage text not null default 'Group Stage',
  group_label text,
  created_at timestamptz not null default now()
);
create index matches_kickoff_idx on public.matches (kickoff_time);
create index matches_stage_idx on public.matches (stage);

-- PREDICTIONS — one per user per match
create table public.predictions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  match_id bigint not null references public.matches(id) on delete cascade,
  predicted_home int not null check (predicted_home >= 0),
  predicted_away int not null check (predicted_away >= 0),
  points_awarded int,
  locked boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, match_id)
);
create index predictions_user_idx on public.predictions (user_id);
create index predictions_match_idx on public.predictions (match_id);

-- FRIENDSHIPS — directed request, accepted = mutual
create table public.friendships (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  friend_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted')),
  created_at timestamptz not null default now(),
  unique (user_id, friend_id),
  check (user_id <> friend_id)
);
create index friendships_user_idx on public.friendships (user_id);
create index friendships_friend_idx on public.friendships (friend_id);

-- ============================================================================
-- LEADERBOARD VIEW (security_invoker so it honors the caller's RLS)
-- ============================================================================
create view public.leaderboard
with (security_invoker = on) as
select
  p.id as user_id,
  p.display_name,
  p.avatar_url,
  coalesce(sum(pr.points_awarded), 0)::int as total_points,
  count(pr.points_awarded) filter (where pr.points_awarded is not null)::int as scored_predictions,
  count(pr.id)::int as total_predictions,
  count(*) filter (where pr.points_awarded = 5)::int as exact_scores
from public.profiles p
left join public.predictions pr on pr.user_id = p.id
group by p.id, p.display_name, p.avatar_url;

grant select on public.leaderboard to authenticated;

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Auto-create a profile row whenever a user signs up.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1), 'Player')
  );
  return new;
end;
$$;

-- The trigger owner runs this; nobody should call it directly via RPC.
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep predictions.updated_at fresh.
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger predictions_set_updated_at
  before update on public.predictions
  for each row execute function public.set_updated_at();

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.matches enable row level security;
alter table public.predictions enable row level security;
alter table public.friendships enable row level security;

-- PROFILES: everyone signed in can read (leaderboard / friend search); owner writes.
create policy "profiles_select_authenticated" on public.profiles
  for select to authenticated using (true);
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- MATCHES: read-only to clients. Writes happen via the service role (cron) only.
create policy "matches_select_all" on public.matches
  for select to anon, authenticated using (true);

-- PREDICTIONS: a user sees their own always, and others' only once locked
-- (prevents pre-kickoff snooping). Inserts/updates only before kickoff.
create policy "predictions_select_visible" on public.predictions
  for select to authenticated using (auth.uid() = user_id or locked = true);
create policy "predictions_insert_before_kickoff" on public.predictions
  for insert to authenticated with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.matches m
      where m.id = match_id and m.kickoff_time > now() and m.status = 'scheduled'
    )
  );
create policy "predictions_update_before_kickoff" on public.predictions
  for update to authenticated using (
    auth.uid() = user_id
    and exists (
      select 1 from public.matches m
      where m.id = match_id and m.kickoff_time > now() and m.status = 'scheduled'
    )
  ) with check (auth.uid() = user_id);

-- FRIENDSHIPS: only the two parties involved can see or change a row.
create policy "friendships_select_involved" on public.friendships
  for select to authenticated using (auth.uid() = user_id or auth.uid() = friend_id);
create policy "friendships_insert_own" on public.friendships
  for insert to authenticated with check (auth.uid() = user_id);
create policy "friendships_update_involved" on public.friendships
  for update to authenticated using (auth.uid() = user_id or auth.uid() = friend_id)
  with check (auth.uid() = user_id or auth.uid() = friend_id);
create policy "friendships_delete_involved" on public.friendships
  for delete to authenticated using (auth.uid() = user_id or auth.uid() = friend_id);
