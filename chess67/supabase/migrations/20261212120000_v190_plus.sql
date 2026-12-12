-- v1.9.0: private live-game channel, server config flags, Chess 67 Plus (subscriptions, is_plus, is_dev, promo codes).
-- Every object below grants exactly what it needs (v1.8.3 rule); server-only functions are revoked from the API roles.

-- ================================================================== 1. private Realtime channel game:<id>
-- The instant-move broadcast (v1.8.4) now runs on a private channel. Realtime Authorization checks these policies on
-- realtime.messages when a client joins (select) and sends (insert): only the game's two players may do either.
create or replace function private.game_topic_player(p_topic text) returns boolean
language sql stable security definer set search_path = public as $$
  select p_topic ~ '^game:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    and exists (select 1 from public.games g where g.id = substr(p_topic, 6)::uuid and auth.uid() in (g.white_id, g.black_id))
$$;
revoke execute on function private.game_topic_player(text) from public, anon;
grant execute on function private.game_topic_player(text) to authenticated;

drop policy if exists "c67 game players receive" on realtime.messages;
drop policy if exists "c67 game players send" on realtime.messages;
create policy "c67 game players receive" on realtime.messages for select to authenticated
  using (realtime.messages.extension = 'broadcast' and private.game_topic_player((select realtime.topic())));
create policy "c67 game players send" on realtime.messages for insert to authenticated
  with check (realtime.messages.extension = 'broadcast' and private.game_topic_player((select realtime.topic())));

-- ================================================================== 2. server config (feature flags)
-- PLUS_LIVE off (default): nothing is limited, no price is shown. ADS_LIVE off: only our own posters.
-- Turned on by the developer in SQL: update public.app_config set value = 'true' where key = 'plus_live';
create table if not exists public.app_config (
  key text primary key,
  value jsonb not null
);
alter table public.app_config enable row level security;
drop policy if exists "anyone reads config" on public.app_config;
create policy "anyone reads config" on public.app_config for select to anon, authenticated using (true);
revoke all on public.app_config from anon, authenticated;
grant select on public.app_config to anon, authenticated;
grant select, insert, update, delete on public.app_config to service_role;
insert into public.app_config (key, value) values ('plus_live', 'false'), ('ads_live', 'false')
  on conflict (key) do nothing;

-- ================================================================== 3. subscriptions (written only by edge functions / SQL)
create table if not exists public.subscriptions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  source text not null check (source in ('paddle', 'play', 'promo', 'dev')),
  plan text not null check (plan in ('monthly', 'yearly', 'promo', 'forever')),
  -- active: renews; canceled: won't renew, Plus until current_period_end; past_due: payment retrying (Plus kept);
  -- ended: refunded, charged back, expired or revoked (no Plus)
  status text not null check (status in ('active', 'canceled', 'past_due', 'ended')),
  current_period_end timestamptz, -- null = no end (forever)
  external_id text not null,      -- Paddle subscription id / Play order id / promo code id / 'dev'
  customer_id text,               -- Paddle customer id (customer portal)
  product_id text,                -- Paddle price id / Play product id
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (source, external_id)
);
create index if not exists subscriptions_user on public.subscriptions (user_id);
alter table public.subscriptions enable row level security;
drop policy if exists "own subscriptions" on public.subscriptions;
create policy "own subscriptions" on public.subscriptions for select to authenticated using (user_id = auth.uid());
revoke all on public.subscriptions from anon, authenticated;
grant select on public.subscriptions to authenticated;
grant select, insert, update, delete on public.subscriptions to service_role;
grant usage, select on all sequences in schema public to service_role;

-- does this user have Plus right now?
create or replace function private.has_plus(p_user uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.subscriptions s
    where s.user_id = p_user and s.status in ('active', 'canceled', 'past_due')
      and (s.current_period_end is null or s.current_period_end > now())
  )
$$;
revoke execute on function private.has_plus(uuid) from public, anon;
grant execute on function private.has_plus(uuid) to authenticated, service_role;

-- ================================================================== 4. profiles: is_plus (badge), is_dev (dev avatar)
alter table public.profiles add column if not exists is_plus boolean not null default false;
alter table public.profiles add column if not exists is_dev boolean not null default false;
-- players can't set either: authenticated may only update (avatar, country) (v1.8.0 column grant). Re-state it.
revoke update on public.profiles from authenticated;
grant update (avatar, country) on public.profiles to authenticated;

-- the golden "DEV" king avatar is allowed only on developer accounts (is_dev is set only in the database)
alter table public.profiles drop constraint if exists profiles_avatar_check;
alter table public.profiles add constraint profiles_avatar_check
  check (avatar ~ '^[KQRBNP]-[ygbrpk]$' or (avatar = 'dev-king' and is_dev));

-- is_plus follows the subscriptions table
create or replace function private.sync_is_plus() returns trigger
language plpgsql security definer set search_path = public, private as $$
declare
  u uuid := coalesce(new.user_id, old.user_id);
begin
  update public.profiles set is_plus = private.has_plus(u) where id = u and is_plus is distinct from private.has_plus(u);
  return null;
end $$;
revoke execute on function private.sync_is_plus() from public, anon, authenticated;
drop trigger if exists subscriptions_is_plus on public.subscriptions;
create trigger subscriptions_is_plus after insert or update or delete on public.subscriptions
  for each row execute function private.sync_is_plus();

-- periods that ran out without a webhook (promo codes, a missed event): refreshed hourly where pg_cron exists,
-- and live in every check (has_plus / plus_ids / get_profile compute it from subscriptions)
create or replace function private.refresh_plus_flags() returns void
language sql security definer set search_path = public, private as $$
  update public.profiles p set is_plus = private.has_plus(p.id) where p.is_plus is distinct from private.has_plus(p.id)
$$;
revoke execute on function private.refresh_plus_flags() from public, anon, authenticated;
do $$
begin
  create extension if not exists pg_cron;
  perform cron.unschedule(jobid) from cron.job where jobname = 'c67-plus-flags';
  perform cron.schedule('c67-plus-flags', '7 * * * *', 'select private.refresh_plus_flags()');
exception when others then
  raise notice 'pg_cron not available: %', sqlerrm;
end $$;

-- the golden king badge: which of these players have Plus (public by design: others see the badge)
create or replace function public.plus_ids(p_ids uuid[]) returns setof uuid
language sql stable security definer set search_path = public, private as $$
  select p.id from public.profiles p
  where p.id = any (p_ids[1:200]) and private.has_plus(p.id)
$$;
revoke execute on function public.plus_ids(uuid[]) from public, anon;
grant execute on function public.plus_ids(uuid[]) to authenticated;

-- my Plus state for the app (one call): flag, live status, the subscription that gives it
create or replace function public.my_plus() returns jsonb
language sql stable security definer set search_path = public, private as $$
  select jsonb_build_object(
    'plus', private.has_plus(private.me()),
    'dev', coalesce((select is_dev from public.profiles where id = private.me()), false),
    'sub', (select to_jsonb(s) - 'user_id' - 'id' from public.subscriptions s
            where s.user_id = private.me() and s.status in ('active', 'canceled', 'past_due')
              and (s.current_period_end is null or s.current_period_end > now())
            order by s.current_period_end desc nulls first limit 1)
  )
$$;
revoke execute on function public.my_plus() from public, anon;
grant execute on function public.my_plus() to authenticated;

-- get_profile: + is_plus, is_dev
create or replace function public.get_profile(p_id uuid default null, p_username text default null) returns jsonb
language plpgsql stable security definer set search_path = public, private as $$
declare
  me uuid := private.me();
  p public.profiles;
  rel text := 'none';
begin
  if p_id is not null then select * into p from public.profiles where id = p_id;
  else select * into p from public.profiles where lower(username) = lower(p_username); end if;
  if p.id is null then return null; end if;
  if exists (select 1 from public.blocks where blocker = p.id and blocked = me) then return null; end if;
  if p.id = me then rel := 'self';
  elsif exists (select 1 from public.blocks where blocker = me and blocked = p.id) then rel := 'blocked';
  elsif private.are_friends(me, p.id) then rel := 'friend';
  elsif exists (select 1 from public.friendships where user_id = me and friend_id = p.id) then rel := 'outgoing';
  elsif exists (select 1 from public.friendships where user_id = p.id and friend_id = me) then rel := 'incoming';
  end if;
  return jsonb_build_object(
    'id', p.id, 'username', p.username, 'avatar', p.avatar, 'country', p.country, 'created_at', p.created_at,
    'relation', rel, 'is_plus', private.has_plus(p.id), 'is_dev', p.is_dev,
    'games', (select count(*) from public.games g where p.id in (g.white_id, g.black_id) and g.status = 'finished'),
    'ratings', coalesce((select jsonb_object_agg(r.tclass, jsonb_build_object('rating', round(r.rating), 'rd', round(r.rd), 'games', r.games))
                         from public.ratings r where r.user_id = p.id), '{}'::jsonb)
  );
end $$;
grant execute on function public.get_profile(uuid, text) to authenticated;

-- ================================================================== 5. promo codes (server only)
create table if not exists public.promo_codes (
  id uuid primary key default gen_random_uuid(),
  code_hash text not null unique,    -- sha256 hex of the upper-cased code; the code itself is never stored
  days integer check (days is null or days > 0), -- null = forever
  max_uses integer not null default 1 check (max_uses > 0),
  uses integer not null default 0,
  expires_at timestamptz,
  note text,
  disabled boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.promo_redemptions (
  id bigint generated always as identity primary key,
  code_id uuid not null references public.promo_codes (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  redeemed_at timestamptz not null default now(),
  unique (code_id, user_id)
);
create table if not exists private.promo_attempts (
  user_id uuid not null,
  at timestamptz not null default now()
);
create index if not exists promo_attempts_user on private.promo_attempts (user_id, at);
alter table public.promo_codes enable row level security;
alter table public.promo_redemptions enable row level security;
-- RLS on, no policies, no grants: only the server (service_role / security definer functions) touches them
revoke all on public.promo_codes, public.promo_redemptions from anon, authenticated;
grant select, insert, update, delete on public.promo_codes, public.promo_redemptions to service_role;
grant usage, select on all sequences in schema public to service_role;

create or replace function private.promo_hash(p_code text) returns text
language sql immutable set search_path = '' as $$
  select encode(extensions.digest(upper(btrim(p_code)), 'sha256'), 'hex')
$$;
revoke execute on function private.promo_hash(text) from public, anon, authenticated;

-- redeem: 'ok' (+ end date or forever) | 'invalid' | 'used' (by you) | 'expired' | 'full' | 'rate' | 'guest'
create or replace function public.redeem_promo(p_code text) returns jsonb
language plpgsql volatile security definer set search_path = public, private as $$
declare
  me uuid := auth.uid();
  c public.promo_codes;
  ends timestamptz;
begin
  if me is null then return jsonb_build_object('status', 'guest'); end if;
  -- rate limit: 5 tries per 10 minutes per account
  delete from private.promo_attempts where at < now() - interval '1 day';
  if (select count(*) from private.promo_attempts where user_id = me and at > now() - interval '10 minutes') >= 5 then
    return jsonb_build_object('status', 'rate');
  end if;
  insert into private.promo_attempts (user_id) values (me);
  if p_code is null or length(btrim(p_code)) not between 4 and 64 then return jsonb_build_object('status', 'invalid'); end if;
  select * into c from public.promo_codes where code_hash = private.promo_hash(p_code) for update;
  if c.id is null or c.disabled then return jsonb_build_object('status', 'invalid'); end if;
  if exists (select 1 from public.promo_redemptions where code_id = c.id and user_id = me) then
    return jsonb_build_object('status', 'used');
  end if;
  if c.expires_at is not null and c.expires_at <= now() then return jsonb_build_object('status', 'expired'); end if;
  if c.uses >= c.max_uses then return jsonb_build_object('status', 'full'); end if;
  ends := case when c.days is null then null else now() + make_interval(days => c.days) end;
  update public.promo_codes set uses = uses + 1 where id = c.id;
  insert into public.promo_redemptions (code_id, user_id) values (c.id, me);
  insert into public.subscriptions (user_id, source, plan, status, current_period_end, external_id)
    values (me, 'promo', case when c.days is null then 'forever' else 'promo' end, 'active', ends, c.id::text || ':' || me::text);
  return jsonb_build_object('status', 'ok', 'ends', ends, 'forever', c.days is null);
end $$;
revoke execute on function public.redeem_promo(text) from public, anon;
grant execute on function public.redeem_promo(text) to authenticated;

-- developer tools (scripts/promo.mjs with the service key, or SQL): create / list / disable
create or replace function public.promo_create(p_code text, p_days integer, p_uses integer, p_expires timestamptz, p_note text) returns uuid
language sql volatile security definer set search_path = public, private as $$
  insert into public.promo_codes (code_hash, days, max_uses, expires_at, note)
  values (private.promo_hash(p_code), p_days, coalesce(p_uses, 1), p_expires, p_note) returning id
$$;
create or replace function public.promo_list() returns table (id uuid, days integer, max_uses integer, uses integer, expires_at timestamptz, note text, disabled boolean, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select id, days, max_uses, uses, expires_at, note, disabled, created_at from public.promo_codes order by created_at desc
$$;
create or replace function public.promo_disable(p_code text) returns boolean
language sql volatile security definer set search_path = public, private as $$
  with u as (update public.promo_codes set disabled = true where code_hash = private.promo_hash(p_code) or id::text = p_code returning 1)
  select exists (select 1 from u)
$$;
revoke execute on function public.promo_create(text, integer, integer, timestamptz, text), public.promo_list(),
  public.promo_disable(text) from public, anon, authenticated;
grant execute on function public.promo_create(text, integer, integer, timestamptz, text), public.promo_list(),
  public.promo_disable(text) to service_role;
