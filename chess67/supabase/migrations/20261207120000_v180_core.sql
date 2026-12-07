-- Chess 67 v1.8.0: accounts, sync, friends, challenges, live games.
-- Every table has Row Level Security ON with explicit policies. Clients never write to games, ratings,
-- friendships, blocks, challenges, presence or the queue directly: they call the RPCs below (security definer,
-- each checks auth.uid()) or the edge functions (make-move, claim-timeout, game-action, sign-in, delete-account).

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- ------------------------------------------------------------------ username rules (src/lib/nameRules.json)
create table private.name_words (
  word text not null,
  kind text not null check (kind in ('reserved', 'reserved_prefix', 'offensive', 'offensive_exact')),
  primary key (kind, word)
);
alter table private.name_words enable row level security;
create policy "server only" on private.name_words for all to anon, authenticated using (false) with check (false);

insert into private.name_words (kind, word)
select 'reserved', w from unnest(array['admin','administrator','sev','ellis','coach','coachellis','chess67','chess_67','chess','mod','moderator','support','staff','official','system','root','null','undefined','deleted','deletedplayer','deleted_player','anonymous','guest','player','team','help','info','security','owner','supabase','api','bot','server','test','you','me','everyone','nobody']) w
union all
select 'reserved_prefix', w from unnest(array['admin','chess67','chess_67','moderator','support','official','staff']) w
union all
select 'offensive', w from unnest(array['fuck','shit','bitch','cunt','nigger','nigga','faggot','retard','whore','slut','penis','vagina','dildo','porn','hitler','paedo','molest','asshole','bastard','wank','twat','pussy','jizz','boob','motherf','scheisse','hurensohn','fotze','wichser','putain','salope','connard','mierda','cabron','pendejo','kurwa','kurva','blyat','pizda','mudak','putka','cazzo','stronzo','vaffanculo','orospu','sikis','kanker','jebem','kutas','chuj']) w
union all
select 'offensive_exact', w from unnest(array['ass','fag','cum','dick','sex','nazi','rape','rapist','hoe','tit','tits','kys','pedo','puta','cock','suka','merde']) w;

create function private.fold_name(n text) returns text language sql immutable as $$
  select translate(lower(n), '013457@$8', 'oieastasb')
$$;

-- ------------------------------------------------------------------ profiles
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  avatar text not null default 'N-y' check (avatar ~ '^[KQRBNP]-[ygbrpk]$'),
  country text check (country is null or country ~ '^[A-Z]{2}$'),
  terms_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index profiles_username_lower on public.profiles (lower(username));
alter table public.profiles enable row level security;

-- null = fine; else 'format' | 'reserved' | 'offensive' | 'taken'
create function private.username_problem(n text) returns text
language plpgsql stable security definer set search_path = public, private as $$
declare
  l text := lower(n);
  f text;
  flat text;
begin
  if n is null or n !~ '^[A-Za-z0-9_]{3,20}$' then return 'format'; end if;
  if exists (select 1 from private.name_words w where w.kind = 'reserved' and w.word = l)
     or exists (select 1 from private.name_words w where w.kind = 'reserved_prefix' and l like w.word || '%') then
    return 'reserved';
  end if;
  f := private.fold_name(l);
  flat := replace(f, '_', '');
  if exists (select 1 from private.name_words w where w.kind = 'offensive' and position(w.word in flat) > 0)
     or exists (select 1 from private.name_words w where w.kind = 'offensive_exact' and (w.word = flat or w.word = any (string_to_array(f, '_')))) then
    return 'offensive';
  end if;
  if exists (select 1 from public.profiles p where lower(p.username) = l) then return 'taken'; end if;
  return null;
end $$;

-- sign-up form: is this name free? (anyone may ask; sign-in never reveals names)
create function public.check_username(p_name text) returns text
language sql stable security definer set search_path = public, private as $$
  select coalesce(private.username_problem(p_name), 'ok')
$$;

-- a new auth user gets a profile; a bad or taken username makes the sign-up fail
create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = public, private as $$
declare
  u text := new.raw_user_meta_data ->> 'username';
  p text := private.username_problem(u);
  a text := coalesce(new.raw_user_meta_data ->> 'avatar', 'N-y');
begin
  if p is not null then
    raise exception 'username_%', p using errcode = 'P0001';
  end if;
  if a !~ '^[KQRBNP]-[ygbrpk]$' then a := 'N-y'; end if;
  insert into public.profiles (id, username, avatar, terms_at)
  values (new.id, u, a, case when (new.raw_user_meta_data ->> 'terms') = 'yes' then now() end);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function private.handle_new_user();

-- ------------------------------------------------------------------ online ratings (Glicko-2, per time class)
create table public.ratings (
  user_id uuid not null references public.profiles (id) on delete cascade,
  tclass text not null check (tclass in ('bullet', 'blitz', 'rapid')),
  rating double precision not null default 1200,
  rd double precision not null default 350,
  vol double precision not null default 0.06,
  games integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, tclass)
);
alter table public.ratings enable row level security;

-- ------------------------------------------------------------------ friends and blocks
create table public.friendships (
  user_id uuid not null references public.profiles (id) on delete cascade,   -- who asked
  friend_id uuid not null references public.profiles (id) on delete cascade, -- who was asked
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  primary key (user_id, friend_id),
  check (user_id <> friend_id)
);
create unique index friendships_pair on public.friendships (least(user_id, friend_id), greatest(user_id, friend_id));
create index friendships_friend on public.friendships (friend_id);
alter table public.friendships enable row level security;

create table public.blocks (
  blocker uuid not null references public.profiles (id) on delete cascade,
  blocked uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker, blocked),
  check (blocker <> blocked)
);
create index blocks_blocked on public.blocks (blocked);
alter table public.blocks enable row level security;

-- ------------------------------------------------------------------ games (server state; written only by the edge functions)
create table public.games (
  id uuid primary key default gen_random_uuid(),
  white_id uuid references public.profiles (id) on delete set null,
  black_id uuid references public.profiles (id) on delete set null,
  white_name text,           -- null after the player deleted their account: shown as "deleted player"
  black_name text,
  white_avatar text,
  black_avatar text,
  white_rating integer,      -- before the game
  black_rating integer,
  white_diff integer,        -- rating change (rated games)
  black_diff integer,
  base_ms integer not null,
  inc_ms integer not null,
  tclass text not null check (tclass in ('bullet', 'blitz', 'rapid')),
  rated boolean not null,
  start_fen text not null default 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  fen text not null default 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  moves text[] not null default '{}',
  ply integer not null default 0,
  white_ms integer not null,
  black_ms integer not null,
  last_move_at timestamptz not null default now(),
  status text not null default 'active' check (status in ('active', 'finished', 'aborted')),
  result text check (result in ('1-0', '0-1', '1/2-1/2')),
  reason text,
  draw_offer text check (draw_offer in ('w', 'b')),
  takeback_offer text check (takeback_offer in ('w', 'b')),
  challenge_id uuid,
  rematch_of uuid,
  created_at timestamptz not null default now(),
  ended_at timestamptz
);
create index games_white on public.games (white_id, created_at desc);
create index games_black on public.games (black_id, created_at desc);
create index games_active on public.games (status) where status = 'active';
alter table public.games enable row level security;

-- ------------------------------------------------------------------ challenges
create table public.challenges (
  id uuid primary key default gen_random_uuid(),
  from_id uuid not null references public.profiles (id) on delete cascade,
  to_id uuid not null references public.profiles (id) on delete cascade,
  base_s integer not null,
  inc_s integer not null,
  color text not null check (color in ('white', 'black', 'random')), -- the challenger's colour
  rated boolean not null default true,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'cancelled', 'expired')),
  game_id uuid references public.games (id) on delete set null,
  rematch_of uuid references public.games (id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '10 minutes',
  check (from_id <> to_id)
);
-- one open challenge per pair of players
create unique index challenges_one_open on public.challenges (least(from_id, to_id), greatest(from_id, to_id)) where status = 'pending';
create index challenges_to on public.challenges (to_id, status);
alter table public.challenges enable row level security;

-- ------------------------------------------------------------------ presence (friends' online status), per-game connection, chat
create table public.presence (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  seen_at timestamptz not null default now(),
  game_id uuid references public.games (id) on delete set null
);
alter table public.presence enable row level security;

create table public.game_presence (
  game_id uuid not null references public.games (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  seen_at timestamptz not null default now(),
  primary key (game_id, user_id)
);
alter table public.game_presence enable row level security;

-- preset messages only (0 Good luck! 1 Have fun! 2 Good game! 3 Well played 4 Thanks 5 Oops): no free text
create table public.game_chat (
  id bigint generated always as identity primary key,
  game_id uuid not null references public.games (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete set null,
  msg smallint not null check (msg between 0 and 5),
  created_at timestamptz not null default now()
);
create index game_chat_game on public.game_chat (game_id, id);
alter table public.game_chat enable row level security;

-- ------------------------------------------------------------------ random-opponent queue
create table public.queue (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  base_s integer not null,
  inc_s integer not null,
  rated boolean not null default true,
  rating integer not null,
  joined_at timestamptz not null default now(),
  seen_at timestamptz not null default now(),
  matched_game uuid references public.games (id) on delete set null
);
alter table public.queue enable row level security;

-- ------------------------------------------------------------------ sync (progress, settings, Sev games)
create table public.user_data (
  user_id uuid not null references public.profiles (id) on delete cascade,
  key text not null check (key ~ '^[a-zA-Z0-9_-]{1,40}$'),
  value jsonb not null,
  version integer not null default 1,
  updated_at timestamptz not null default now(),
  primary key (user_id, key),
  check (octet_length(value::text) < 3000000)
);
alter table public.user_data enable row level security;

-- ------------------------------------------------------------------ reports (read in the Supabase dashboard)
create table public.reports (
  id bigint generated always as identity primary key,
  reporter uuid default auth.uid() references public.profiles (id) on delete set null,
  reported uuid references public.profiles (id) on delete set null,
  reported_name text,
  reason text not null check (reason in ('name', 'cheating', 'abuse', 'other')),
  details text check (details is null or char_length(details) <= 500),
  game_id uuid references public.games (id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.reports enable row level security;

-- ------------------------------------------------------------------ sign-in rate limit (5 per minute per IP and per name)
create table private.signin_attempts (
  id bigint generated always as identity primary key,
  key text not null,
  at timestamptz not null default now()
);
create index signin_attempts_key on private.signin_attempts (key, at);
alter table private.signin_attempts enable row level security;
create policy "server only" on private.signin_attempts for all to anon, authenticated using (false) with check (false);

-- ================================================================== helpers
create function private.is_blocked_between(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.blocks where (blocker = a and blocked = b) or (blocker = b and blocked = a))
$$;

create function private.are_friends(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.friendships
    where status = 'accepted' and ((user_id = a and friend_id = b) or (user_id = b and friend_id = a))
  )
$$;

-- whose profile may I read? myself, anyone I have a friendship/request with, a challenge with or a game with
create function private.can_see_profile(target uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and (
    target = auth.uid()
    or exists (select 1 from public.friendships f where (f.user_id = auth.uid() and f.friend_id = target) or (f.friend_id = auth.uid() and f.user_id = target))
    or exists (select 1 from public.challenges c where (c.from_id = auth.uid() and c.to_id = target) or (c.to_id = auth.uid() and c.from_id = target))
    or exists (select 1 from public.games g where (g.white_id = auth.uid() and g.black_id = target) or (g.black_id = auth.uid() and g.white_id = target))
  )
$$;

create function private.is_player(p_game uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.games g where g.id = p_game and auth.uid() in (g.white_id, g.black_id))
$$;

create function public.tclass_of(base_s integer, inc_s integer) returns text
language sql immutable as $$
  select case when base_s + 40 * inc_s < 180 then 'bullet' when base_s + 40 * inc_s < 480 then 'blitz' else 'rapid' end
$$;

create function private.valid_tc(base_s integer, inc_s integer) returns boolean
language sql immutable as $$
  select (base_s, inc_s) in ((60, 0), (180, 0), (180, 2), (300, 0), (600, 0), (900, 10), (1800, 0))
$$;

create function private.rating_of(p_user uuid, p_class text) returns integer
language sql stable security definer set search_path = public as $$
  select coalesce((select round(rating)::integer from public.ratings where user_id = p_user and tclass = p_class), 1200)
$$;

-- ================================================================== policies
-- profiles: read the ones you're connected to; change only your own avatar and flag
create policy "read connected profiles" on public.profiles for select to authenticated using (private.can_see_profile(id));
create policy "update own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "read connected ratings" on public.ratings for select to authenticated using (private.can_see_profile(user_id));

create policy "read own friendships" on public.friendships for select to authenticated using (auth.uid() in (user_id, friend_id));
create policy "read own blocks" on public.blocks for select to authenticated using (blocker = auth.uid());

-- games: the two players, and anyone once the game is over. No insert/update/delete policy: no client writes.
create policy "players and finished games" on public.games for select to authenticated
  using (auth.uid() in (white_id, black_id) or status <> 'active');

create policy "own challenges" on public.challenges for select to authenticated using (auth.uid() in (from_id, to_id));

-- presence: yourself, and friends who haven't blocked you (and you them)
create policy "friends see presence" on public.presence for select to authenticated
  using (user_id = auth.uid() or (private.are_friends(auth.uid(), user_id) and not private.is_blocked_between(auth.uid(), user_id)));

create policy "players see game presence" on public.game_presence for select to authenticated using (private.is_player(game_id));

create policy "players read chat" on public.game_chat for select to authenticated using (private.is_player(game_id));
create policy "players send presets" on public.game_chat for insert to authenticated
  with check (user_id = auth.uid() and private.is_player(game_id) and msg between 0 and 5);

create policy "own queue entry" on public.queue for select to authenticated using (user_id = auth.uid());

create policy "own data read" on public.user_data for select to authenticated using (user_id = auth.uid());
create policy "own data insert" on public.user_data for insert to authenticated with check (user_id = auth.uid());
create policy "own data update" on public.user_data for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own data delete" on public.user_data for delete to authenticated using (user_id = auth.uid());

create policy "file a report" on public.reports for insert to authenticated with check (reporter = auth.uid());
create policy "reports are read in the dashboard" on public.reports for select to authenticated using (false);

-- ================================================================== grants (defence in depth on top of RLS)
revoke all on all tables in schema public from anon;
revoke all on public.profiles, public.ratings, public.friendships, public.blocks, public.games, public.challenges,
  public.presence, public.game_presence, public.game_chat, public.queue, public.user_data, public.reports from authenticated;
grant select on public.profiles, public.ratings, public.friendships, public.blocks, public.games, public.challenges,
  public.presence, public.game_presence, public.game_chat, public.queue to authenticated;
grant update (avatar, country) on public.profiles to authenticated;
grant insert (game_id, user_id, msg) on public.game_chat to authenticated;
grant select, insert, update, delete on public.user_data to authenticated;
grant insert (reporter, reported, reported_name, reason, details, game_id) on public.reports to authenticated;
-- (service_role keeps full access: the edge functions)

-- ================================================================== RPCs (each checks auth.uid())
create function private.me() returns uuid language plpgsql stable as $$
begin
  if auth.uid() is null then raise exception 'not_signed_in' using errcode = '28000'; end if;
  return auth.uid();
end $$;

-- a player's public card: by id or exact username (case ignored). Null if not found or they blocked you.
create function public.get_profile(p_id uuid default null, p_username text default null) returns jsonb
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
    'relation', rel,
    'games', (select count(*) from public.games g where p.id in (g.white_id, g.black_id) and g.status = 'finished'),
    'ratings', coalesce((select jsonb_object_agg(r.tclass, jsonb_build_object('rating', round(r.rating), 'rd', round(r.rd), 'games', r.games))
                         from public.ratings r where r.user_id = p.id), '{}'::jsonb)
  );
end $$;

-- friends list with requests and online status (presence follows the same rules as the presence table's policy)
create function public.my_friends() returns table (
  id uuid, username text, avatar text, country text, status text, online boolean, playing uuid, since timestamptz
)
language sql stable security definer set search_path = public, private as $$
  select p.id, p.username, p.avatar, p.country,
    case when f.status = 'accepted' then 'friend' when f.user_id = private.me() then 'outgoing' else 'incoming' end,
    (f.status = 'accepted' and not private.is_blocked_between(private.me(), p.id) and pr.seen_at > now() - interval '70 seconds'),
    case when f.status = 'accepted' and not private.is_blocked_between(private.me(), p.id) and pr.seen_at > now() - interval '70 seconds' then pr.game_id end,
    coalesce(f.accepted_at, f.created_at)
  from public.friendships f
  join public.profiles p on p.id = case when f.user_id = private.me() then f.friend_id else f.user_id end
  left join public.presence pr on pr.user_id = p.id
  where private.me() in (f.user_id, f.friend_id)
  order by p.username
$$;

-- 'sent' | 'accepted' (they had asked you) | 'already' | 'not_found' | 'self' | 'blocked' (you blocked them)
create function public.friend_request(p_username text) returns text
language plpgsql security definer set search_path = public, private as $$
declare
  me uuid := private.me();
  them uuid;
begin
  select id into them from public.profiles where lower(username) = lower(trim(p_username));
  if them is null then return 'not_found'; end if;
  if them = me then return 'self'; end if;
  if exists (select 1 from public.blocks where blocker = me and blocked = them) then return 'blocked'; end if;
  -- they blocked you: say nothing, store nothing
  if exists (select 1 from public.blocks where blocker = them and blocked = me) then return 'sent'; end if;
  if exists (select 1 from public.friendships where user_id = them and friend_id = me and status = 'pending') then
    update public.friendships set status = 'accepted', accepted_at = now() where user_id = them and friend_id = me;
    return 'accepted';
  end if;
  if exists (select 1 from public.friendships where (user_id = me and friend_id = them) or (user_id = them and friend_id = me)) then
    return 'already';
  end if;
  insert into public.friendships (user_id, friend_id) values (me, them);
  return 'sent';
end $$;

create function public.friend_respond(p_user uuid, p_accept boolean) returns void
language plpgsql security definer set search_path = public, private as $$
declare me uuid := private.me();
begin
  if p_accept then
    update public.friendships set status = 'accepted', accepted_at = now()
    where user_id = p_user and friend_id = me and status = 'pending';
  else
    delete from public.friendships where user_id = p_user and friend_id = me and status = 'pending';
  end if;
end $$;

-- cancel your request, or remove a friend
create function public.friend_remove(p_user uuid) returns void
language plpgsql security definer set search_path = public, private as $$
declare me uuid := private.me();
begin
  delete from public.friendships where (user_id = me and friend_id = p_user) or (user_id = p_user and friend_id = me);
  update public.challenges set status = 'cancelled'
  where status = 'pending' and ((from_id = me and to_id = p_user) or (from_id = p_user and to_id = me));
end $$;

create function public.block_user(p_user uuid) returns void
language plpgsql security definer set search_path = public, private as $$
declare me uuid := private.me();
begin
  if p_user = me then return; end if;
  perform public.friend_remove(p_user);
  insert into public.blocks (blocker, blocked) values (me, p_user) on conflict do nothing;
end $$;

create function public.unblock_user(p_user uuid) returns void
language plpgsql security definer set search_path = public, private as $$
begin
  delete from public.blocks where blocker = private.me() and blocked = p_user;
end $$;

create function public.my_blocks() returns table (id uuid, username text, avatar text)
language sql stable security definer set search_path = public, private as $$
  select p.id, p.username, p.avatar from public.blocks b join public.profiles p on p.id = b.blocked
  where b.blocker = private.me() order by p.username
$$;

create function public.report_player(p_user uuid, p_reason text, p_details text default null, p_game uuid default null) returns void
language plpgsql security definer set search_path = public, private as $$
declare me uuid := private.me();
begin
  if p_user = me then return; end if;
  insert into public.reports (reporter, reported, reported_name, reason, details, game_id)
  values (me, p_user, (select username from public.profiles where id = p_user), p_reason, nullif(left(trim(coalesce(p_details, '')), 500), ''), p_game);
end $$;

-- ------------------------------------------------------------------ presence
create function public.ping(p_game uuid default null) returns void
language plpgsql security definer set search_path = public, private as $$
declare me uuid := private.me();
begin
  insert into public.presence (user_id, seen_at, game_id) values (me, now(), p_game)
  on conflict (user_id) do update set seen_at = now(), game_id = excluded.game_id;
end $$;

-- in a live game: every few seconds (the server checks it before a disconnect win is given)
create function public.game_ping(p_game uuid) returns void
language plpgsql security definer set search_path = public, private as $$
declare me uuid := private.me();
begin
  if not exists (select 1 from public.games where id = p_game and me in (white_id, black_id)) then return; end if;
  insert into public.game_presence (game_id, user_id, seen_at) values (p_game, me, now())
  on conflict (game_id, user_id) do update set seen_at = now();
  insert into public.presence (user_id, seen_at, game_id)
  values (me, now(), case when exists (select 1 from public.games where id = p_game and status = 'active') then p_game end)
  on conflict (user_id) do update set seen_at = now(), game_id = excluded.game_id;
end $$;

-- ------------------------------------------------------------------ games: created only here (from a challenge or the queue)
create function private.create_game(p_white uuid, p_black uuid, p_base integer, p_inc integer, p_rated boolean,
                                    p_challenge uuid, p_rematch uuid) returns uuid
language plpgsql security definer set search_path = public, private as $$
declare
  cls text := public.tclass_of(p_base, p_inc);
  gid uuid;
begin
  insert into public.games (white_id, black_id, white_name, black_name, white_avatar, black_avatar, white_rating, black_rating,
                            base_ms, inc_ms, tclass, rated, white_ms, black_ms, challenge_id, rematch_of)
  select p_white, p_black, w.username, b.username, w.avatar, b.avatar, private.rating_of(p_white, cls), private.rating_of(p_black, cls),
         p_base * 1000, p_inc * 1000, cls, p_rated, p_base * 1000, p_base * 1000, p_challenge, p_rematch
  from public.profiles w, public.profiles b where w.id = p_white and b.id = p_black
  returning id into gid;
  if gid is null then raise exception 'player_gone'; end if;
  return gid;
end $$;

-- ------------------------------------------------------------------ challenges
create function public.create_challenge(p_to uuid, p_base integer, p_inc integer, p_color text, p_rated boolean,
                                        p_rematch uuid default null) returns uuid
language plpgsql security definer set search_path = public, private as $$
declare
  me uuid := private.me();
  g public.games;
  col text := p_color;
  cid uuid;
begin
  if p_to = me then raise exception 'self'; end if;
  if not private.valid_tc(p_base, p_inc) then raise exception 'bad_time_control'; end if;
  if col not in ('white', 'black', 'random') then raise exception 'bad_color'; end if;
  if private.is_blocked_between(me, p_to) then raise exception 'unavailable'; end if;
  if p_rematch is not null then
    -- a rematch is allowed with any opponent of that game (random opponents too), colours swapped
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
  insert into public.challenges (from_id, to_id, base_s, inc_s, color, rated, rematch_of)
  values (me, p_to, p_base, p_inc, col, p_rated, p_rematch) returning id into cid;
  return cid;
end $$;

create function public.cancel_challenge(p_id uuid) returns void
language plpgsql security definer set search_path = public, private as $$
begin
  update public.challenges set status = 'cancelled' where id = p_id and from_id = private.me() and status = 'pending';
end $$;

create function public.decline_challenge(p_id uuid) returns void
language plpgsql security definer set search_path = public, private as $$
begin
  update public.challenges set status = 'declined' where id = p_id and to_id = private.me() and status = 'pending';
end $$;

-- only the player the challenge is meant for can accept it; returns the new game's id
create function public.accept_challenge(p_id uuid) returns uuid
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
  gid := private.create_game(w, b, c.base_s, c.inc_s, c.rated, c.id, c.rematch_of);
  update public.challenges set status = 'accepted', game_id = gid where id = p_id;
  return gid;
end $$;

create function public.my_challenges() returns table (
  id uuid, from_id uuid, to_id uuid, other_name text, other_avatar text, incoming boolean,
  base_s integer, inc_s integer, color text, rated boolean, rematch_of uuid, created_at timestamptz, expires_at timestamptz
)
language sql stable security definer set search_path = public, private as $$
  select c.id, c.from_id, c.to_id, p.username, p.avatar, c.to_id = private.me(), c.base_s, c.inc_s, c.color, c.rated, c.rematch_of,
         c.created_at, c.expires_at
  from public.challenges c
  join public.profiles p on p.id = case when c.from_id = private.me() then c.to_id else c.from_id end
  where private.me() in (c.from_id, c.to_id) and c.status = 'pending' and c.expires_at > now()
  order by c.created_at desc
$$;

-- ------------------------------------------------------------------ random opponent (simple queue: ±200, widening by 50 every 10 s)
create function public.queue_join(p_base integer, p_inc integer, p_rated boolean default true) returns uuid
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
    gid := private.create_game(me, opp.user_id, p_base, p_inc, p_rated, null, null);
  else
    gid := private.create_game(opp.user_id, me, p_base, p_inc, p_rated, null, null);
  end if;
  update public.queue set matched_game = gid where user_id = opp.user_id;
  delete from public.queue where user_id = me;
  return gid;
end $$;

create function public.queue_leave() returns void
language plpgsql security definer set search_path = public, private as $$
begin
  delete from public.queue where user_id = private.me() and matched_game is null;
end $$;

-- ================================================================== server-only (edge functions, service_role)
create function public.signin_attempt(p_ip text, p_login text) returns boolean
language plpgsql security definer set search_path = public, private as $$
declare
  ki text := 'ip:' || coalesce(p_ip, '?');
  ku text := 'user:' || lower(coalesce(p_login, ''));
begin
  delete from private.signin_attempts where at < now() - interval '10 minutes';
  if (select count(*) from private.signin_attempts where key = ki and at > now() - interval '1 minute') >= 5
     or (select count(*) from private.signin_attempts where key = ku and at > now() - interval '1 minute') >= 5 then
    return false;
  end if;
  insert into private.signin_attempts (key) values (ki), (ku);
  return true;
end $$;

-- username -> email for the sign-in function (never sent to a client)
create function public.email_for_username(p_name text) returns text
language sql stable security definer set search_path = public, auth as $$
  select u.email::text from auth.users u join public.profiles p on p.id = u.id where lower(p.username) = lower(p_name)
$$;

-- ends a game once (status guard) and writes the new ratings in the same transaction
create function public.finish_game(p_game uuid, p_result text, p_reason text, p_white jsonb, p_black jsonb) returns boolean
language plpgsql security definer set search_path = public as $$
declare g public.games;
begin
  update public.games set
    status = case when p_reason = 'aborted' then 'aborted' else 'finished' end,
    result = case when p_reason = 'aborted' then null else p_result end,
    reason = p_reason, ended_at = now(), draw_offer = null, takeback_offer = null,
    white_diff = case when p_white is not null then (p_white ->> 'diff')::integer end,
    black_diff = case when p_black is not null then (p_black ->> 'diff')::integer end
  where id = p_game and status = 'active'
  returning * into g;
  if g.id is null then return false; end if;
  if g.rated and p_white is not null and g.white_id is not null then
    insert into public.ratings (user_id, tclass, rating, rd, vol, games, updated_at)
    values (g.white_id, g.tclass, (p_white ->> 'rating')::float8, (p_white ->> 'rd')::float8, (p_white ->> 'vol')::float8, 1, now())
    on conflict (user_id, tclass) do update set rating = excluded.rating, rd = excluded.rd, vol = excluded.vol,
      games = public.ratings.games + 1, updated_at = now();
  end if;
  if g.rated and p_black is not null and g.black_id is not null then
    insert into public.ratings (user_id, tclass, rating, rd, vol, games, updated_at)
    values (g.black_id, g.tclass, (p_black ->> 'rating')::float8, (p_black ->> 'rd')::float8, (p_black ->> 'vol')::float8, 1, now())
    on conflict (user_id, tclass) do update set rating = excluded.rating, rd = excluded.rd, vol = excluded.vol,
      games = public.ratings.games + 1, updated_at = now();
  end if;
  update public.presence set game_id = null where game_id = p_game;
  return true;
end $$;

-- ================================================================== function permissions
revoke execute on all functions in schema public from public, anon;
revoke execute on all functions in schema private from public, anon, authenticated;
grant usage on schema private to authenticated, service_role;
-- RLS policies and the RPCs call these from inside (security definer), so authenticated may run them
grant execute on function private.me(), private.username_problem(text), private.fold_name(text), private.rating_of(uuid, text),
  private.valid_tc(integer, integer), private.is_blocked_between(uuid, uuid), private.are_friends(uuid, uuid),
  private.can_see_profile(uuid), private.is_player(uuid) to authenticated, service_role;
-- the sign-up trigger runs as the auth server's role
grant usage on schema private to supabase_auth_admin;
grant execute on function private.handle_new_user(), private.username_problem(text), private.fold_name(text) to supabase_auth_admin;
grant execute on function public.check_username(text) to anon, authenticated;
revoke execute on function public.signin_attempt(text, text), public.email_for_username(text),
  public.finish_game(uuid, text, text, jsonb, jsonb) from authenticated;
grant execute on function public.signin_attempt(text, text), public.email_for_username(text),
  public.finish_game(uuid, text, text, jsonb, jsonb) to service_role;
grant execute on function private.create_game(uuid, uuid, integer, integer, boolean, uuid, uuid) to service_role;
alter default privileges in schema public revoke execute on functions from public, anon;

-- ================================================================== realtime (postgres_changes respect the select policies)
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.games, public.challenges, public.friendships, public.presence,
      public.game_chat, public.game_presence;
  end if;
end $$;
