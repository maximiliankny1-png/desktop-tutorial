-- v1.9.1: FIDE Elo ratings, custom time controls, a classical pool, Chess960 and custom start positions.
-- Every object created here is granted explicitly (see v183_grants); server-only functions are revoked from the API roles.

-- ------------------------------------------------------------------ pools: + classical, + chess960 (one 960 pool)
alter table public.ratings drop constraint if exists ratings_tclass_check;
alter table public.ratings add constraint ratings_tclass_check check (tclass in ('bullet', 'blitz', 'rapid', 'classical', 'chess960'));
alter table public.games drop constraint if exists games_tclass_check;
alter table public.games add constraint games_tclass_check check (tclass in ('bullet', 'blitz', 'rapid', 'classical', 'chess960'));
-- highest rating reached (K = 10 from 2400); existing ratings stay as they are
alter table public.ratings add column if not exists peak double precision;
update public.ratings set peak = rating where peak is null;

-- ------------------------------------------------------------------ games: variant + each player's K when the game started
alter table public.games add column if not exists variant text not null default 'standard';
alter table public.games drop constraint if exists games_variant_check;
alter table public.games add constraint games_variant_check check (variant in ('standard', 'chess960', 'fromPosition'));
alter table public.games add column if not exists white_k integer;
alter table public.games add column if not exists black_k integer;
-- the players' country flags on the live board (Part 0: flags didn't show next to the names)
alter table public.games add column if not exists white_country text;
alter table public.games add column if not exists black_country text;

alter table public.challenges add column if not exists variant text not null default 'standard';
alter table public.challenges drop constraint if exists challenges_variant_check;
alter table public.challenges add constraint challenges_variant_check check (variant in ('standard', 'chess960', 'fromPosition'));
alter table public.challenges add column if not exists start_fen text;

-- ------------------------------------------------------------------ time controls
-- estimated length = base + 40 x increment (lichess): < 3 min bullet, < 8 blitz, < 25 rapid, else classical.
-- Games that already exist keep their pool.
create or replace function public.tclass_of(base_s integer, inc_s integer) returns text
language sql immutable as $$
  select case when base_s + 40 * inc_s < 180 then 'bullet' when base_s + 40 * inc_s < 480 then 'blitz'
              when base_s + 40 * inc_s < 1500 then 'rapid' else 'classical' end
$$;
-- custom clocks: 30 s to 5 h per side, increment 0 to 60 s
create or replace function private.valid_tc(base_s integer, inc_s integer) returns boolean
language sql immutable as $$
  select base_s between 30 and 18000 and inc_s between 0 and 60
$$;

-- a light shape check of a custom start position (the edge function replays it with chess.js on every move, and
-- the app checks it fully before sending): 8 ranks of 8, one king each, no pawns on the first or last rank
create or replace function private.valid_start_fen(p_fen text) returns boolean
language plpgsql immutable as $$
declare
  parts text[] := regexp_split_to_array(coalesce(p_fen, ''), '\s+');
  ranks text[];
  r text;
  n integer;
  ch text;
begin
  if array_length(parts, 1) < 4 or length(p_fen) > 100 then return false; end if;
  if parts[1] !~ '^[pnbrqkPNBRQK1-8/]+$' or parts[2] !~ '^[wb]$' or parts[3] !~ '^(-|[KQkqA-Ha-h]{1,4})$'
     or parts[4] !~ '^(-|[a-h][36])$' then return false; end if;
  ranks := string_to_array(parts[1], '/');
  if array_length(ranks, 1) <> 8 then return false; end if;
  foreach r in array ranks loop
    n := 0;
    foreach ch in array regexp_split_to_array(r, '') loop
      n := n + case when ch ~ '[1-8]' then ch::integer else 1 end;
    end loop;
    if n <> 8 then return false; end if;
  end loop;
  if (length(parts[1]) - length(replace(parts[1], 'K', ''))) <> 1 or (length(parts[1]) - length(replace(parts[1], 'k', ''))) <> 1 then
    return false;
  end if;
  if ranks[1] ~ '[pP]' or ranks[8] ~ '[pP]' then return false; end if;
  return true;
end $$;

-- the K a player would get in a pool right now (FIDE: 40 for the first 30 games, 20 after, 10 from 2400)
create or replace function private.k_of(p_user uuid, p_class text) returns integer
language sql stable security definer set search_path = public as $$
  select case when coalesce(r.peak, r.rating, 0) >= 2400 or coalesce(r.rating, 0) >= 2400 then 10
              when coalesce(r.games, 0) < 30 then 40 else 20 end
  from (select 1) x left join public.ratings r on r.user_id = p_user and r.tclass = p_class
$$;

-- ------------------------------------------------------------------ games are created only here
drop function if exists private.create_game(uuid, uuid, integer, integer, boolean, uuid, uuid);
create or replace function private.create_game(p_white uuid, p_black uuid, p_base integer, p_inc integer, p_rated boolean,
                                               p_challenge uuid, p_rematch uuid, p_variant text default 'standard',
                                               p_fen text default null) returns uuid
language plpgsql security definer set search_path = public, private as $$
declare
  cls text := case when p_variant = 'chess960' then 'chess960' else public.tclass_of(p_base, p_inc) end;
  start text := coalesce(p_fen, 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  rated boolean := p_rated and p_variant <> 'fromPosition'; -- custom positions are never rated
  gid uuid;
begin
  insert into public.games (white_id, black_id, white_name, black_name, white_avatar, black_avatar, white_rating, black_rating,
                            base_ms, inc_ms, tclass, rated, white_ms, black_ms, challenge_id, rematch_of, variant, start_fen, fen,
                            white_k, black_k, white_country, black_country)
  select p_white, p_black, w.username, b.username, w.avatar, b.avatar, private.rating_of(p_white, cls), private.rating_of(p_black, cls),
         p_base * 1000, p_inc * 1000, cls, rated, p_base * 1000, p_base * 1000, p_challenge, p_rematch, p_variant, start, start,
         private.k_of(p_white, cls), private.k_of(p_black, cls), w.country, b.country
  from public.profiles w, public.profiles b where w.id = p_white and b.id = p_black
  returning id into gid;
  if gid is null then raise exception 'player_gone'; end if;
  return gid;
end $$;
revoke execute on function private.create_game(uuid, uuid, integer, integer, boolean, uuid, uuid, text, text) from public, anon, authenticated;
grant execute on function private.create_game(uuid, uuid, integer, integer, boolean, uuid, uuid, text, text) to service_role;

-- ------------------------------------------------------------------ challenges: + variant and start position
drop function if exists public.create_challenge(uuid, integer, integer, text, boolean, uuid);
create or replace function public.create_challenge(p_to uuid, p_base integer, p_inc integer, p_color text, p_rated boolean,
                                                   p_rematch uuid default null, p_variant text default 'standard',
                                                   p_fen text default null) returns uuid
language plpgsql security definer set search_path = public, private as $$
declare
  me uuid := private.me();
  g public.games;
  col text := p_color;
  variant text := coalesce(p_variant, 'standard');
  fen text := p_fen;
  rated boolean := p_rated;
  cid uuid;
begin
  if p_to = me then raise exception 'self'; end if;
  if not private.valid_tc(p_base, p_inc) then raise exception 'bad_time_control'; end if;
  if col not in ('white', 'black', 'random') then raise exception 'bad_color'; end if;
  if variant not in ('standard', 'chess960', 'fromPosition') then raise exception 'bad_variant'; end if;
  if variant = 'standard' then fen := null; end if;
  if variant <> 'standard' and not private.valid_start_fen(fen) then raise exception 'bad_position'; end if;
  if variant = 'fromPosition' then rated := false; end if;
  if private.is_blocked_between(me, p_to) then raise exception 'unavailable'; end if;
  if p_rematch is not null then
    select * into g from public.games where id = p_rematch and status <> 'active'
      and ((white_id = me and black_id = p_to) or (black_id = me and white_id = p_to));
    if g.id is null then raise exception 'unavailable'; end if;
    col := case when g.white_id = me then 'black' else 'white' end;
  elsif not private.are_friends(me, p_to) then
    raise exception 'not_friends';
  end if;
  update public.challenges set status = 'expired'
  where status = 'pending' and expires_at < now() and least(from_id, to_id) = least(me, p_to) and greatest(from_id, to_id) = greatest(me, p_to);
  if exists (select 1 from public.challenges where status = 'pending'
             and least(from_id, to_id) = least(me, p_to) and greatest(from_id, to_id) = greatest(me, p_to)) then
    raise exception 'open_challenge';
  end if;
  insert into public.challenges (from_id, to_id, base_s, inc_s, color, rated, rematch_of, variant, start_fen)
  values (me, p_to, p_base, p_inc, col, rated, p_rematch, variant, fen) returning id into cid;
  return cid;
end $$;
grant execute on function public.create_challenge(uuid, integer, integer, text, boolean, uuid, text, text) to authenticated;

create or replace function public.accept_challenge(p_id uuid) returns uuid
language plpgsql security definer set search_path = public, private as $$
declare
  me uuid := private.me();
  c public.challenges;
  w uuid;
  b uuid;
  gid uuid;
begin
  select * into c from public.challenges where id = p_id for update;
  if c.id is null or c.to_id <> me then raise exception 'not_found'; end if;
  if c.status <> 'pending' then raise exception 'not_pending'; end if;
  if c.expires_at < now() then
    update public.challenges set status = 'expired' where id = p_id;
    raise exception 'expired';
  end if;
  if private.is_blocked_between(c.from_id, me) then raise exception 'unavailable'; end if;
  if c.color = 'white' or (c.color = 'random' and random() < 0.5) then w := c.from_id; b := me; else w := me; b := c.from_id; end if;
  gid := private.create_game(w, b, c.base_s, c.inc_s, c.rated, c.id, c.rematch_of, c.variant, c.start_fen);
  update public.challenges set status = 'accepted', game_id = gid where id = p_id;
  return gid;
end $$;

drop function if exists public.my_challenges();
create or replace function public.my_challenges() returns table (
  id uuid, from_id uuid, to_id uuid, other_name text, other_avatar text, incoming boolean,
  base_s integer, inc_s integer, color text, rated boolean, rematch_of uuid, created_at timestamptz, expires_at timestamptz,
  variant text, start_fen text
)
language sql stable security definer set search_path = public, private as $$
  select c.id, c.from_id, c.to_id, p.username, p.avatar, c.to_id = private.me(), c.base_s, c.inc_s, c.color, c.rated, c.rematch_of,
         c.created_at, c.expires_at, c.variant, c.start_fen
  from public.challenges c
  join public.profiles p on p.id = case when c.from_id = private.me() then c.to_id else c.from_id end
  where private.me() in (c.from_id, c.to_id) and c.status = 'pending' and c.expires_at > now()
  order by c.created_at desc
$$;
grant execute on function public.my_challenges() to authenticated;

-- the random-opponent queue keeps the standard presets' create_game call (new signature, standard variant)
create or replace function public.queue_join(p_base integer, p_inc integer, p_rated boolean default true) returns uuid
language plpgsql security definer set search_path = public, private as $$
declare
  me uuid := private.me();
  mine public.queue;
  opp public.queue;
  r integer := private.rating_of(me, public.tclass_of(p_base, p_inc));
  gid uuid;
begin
  if not private.valid_tc(p_base, p_inc) then raise exception 'bad_time_control'; end if;
  select * into mine from public.queue where user_id = me for update;
  if mine.matched_game is not null then
    delete from public.queue where user_id = me;
    return mine.matched_game;
  end if;
  if mine.user_id is null or mine.base_s <> p_base or mine.inc_s <> p_inc or mine.rated <> p_rated then
    insert into public.queue (user_id, base_s, inc_s, rated, rating) values (me, p_base, p_inc, p_rated, r)
    on conflict (user_id) do update set base_s = p_base, inc_s = p_inc, rated = p_rated, rating = r, joined_at = now(), seen_at = now(), matched_game = null;
    select * into mine from public.queue where user_id = me;
  else
    update public.queue set seen_at = now() where user_id = me;
  end if;
  select * into opp from public.queue q
  where q.user_id <> me and q.matched_game is null and q.base_s = p_base and q.inc_s = p_inc and q.rated = p_rated
    and q.seen_at > now() - interval '15 seconds'
    and abs(q.rating - r) <= least(1000, 200 + 50 * floor(extract(epoch from now() - least(q.joined_at, mine.joined_at)) / 10))
    and not private.is_blocked_between(me, q.user_id)
  order by q.joined_at
  limit 1
  for update skip locked;
  if opp.user_id is null then return null; end if;
  if random() < 0.5 then
    gid := private.create_game(me, opp.user_id, p_base, p_inc, p_rated, null, null, 'standard', null);
  else
    gid := private.create_game(opp.user_id, me, p_base, p_inc, p_rated, null, null, 'standard', null);
  end if;
  update public.queue set matched_game = gid where user_id = opp.user_id;
  delete from public.queue where user_id = me;
  return gid;
end $$;

-- ------------------------------------------------------------------ finish_game: Elo (rating, games, peak)
create or replace function public.finish_game(p_game uuid, p_result text, p_reason text, p_white jsonb, p_black jsonb) returns boolean
language plpgsql security definer set search_path = public as $$
declare g public.games;
begin
  update public.games set
    status = case when p_reason = 'aborted' then 'aborted' else 'finished' end,
    result = case when p_reason = 'aborted' then null else p_result end,
    reason = p_reason, ended_at = now(), draw_offer = null, takeback_offer = null,
    too_short = (rated and p_reason <> 'aborted' and ply < 10),
    white_diff = case when p_white is not null and ply >= 10 then (p_white ->> 'diff')::integer end,
    black_diff = case when p_black is not null and ply >= 10 then (p_black ->> 'diff')::integer end
  where id = p_game and status = 'active'
  returning * into g;
  if g.id is null then return false; end if;
  if g.rated and not g.too_short and g.status = 'finished' and p_white is not null and g.white_id is not null then
    insert into public.ratings (user_id, tclass, rating, games, peak, updated_at)
    values (g.white_id, g.tclass, (p_white ->> 'rating')::float8, 1, (p_white ->> 'peak')::float8, now())
    on conflict (user_id, tclass) do update set rating = excluded.rating, games = public.ratings.games + 1,
      peak = greatest(coalesce(public.ratings.peak, public.ratings.rating), excluded.peak), updated_at = now();
  end if;
  if g.rated and not g.too_short and g.status = 'finished' and p_black is not null and g.black_id is not null then
    insert into public.ratings (user_id, tclass, rating, games, peak, updated_at)
    values (g.black_id, g.tclass, (p_black ->> 'rating')::float8, 1, (p_black ->> 'peak')::float8, now())
    on conflict (user_id, tclass) do update set rating = excluded.rating, games = public.ratings.games + 1,
      peak = greatest(coalesce(public.ratings.peak, public.ratings.rating), excluded.peak), updated_at = now();
  end if;
  update public.presence set game_id = null where game_id = p_game;
  return true;
end $$;
revoke execute on function public.finish_game(uuid, text, text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.finish_game(uuid, text, text, jsonb, jsonb) to service_role;

revoke execute on function private.k_of(uuid, text), private.valid_start_fen(text) from public, anon;
grant execute on function private.k_of(uuid, text), private.valid_start_fen(text), private.valid_tc(integer, integer) to authenticated, service_role;
