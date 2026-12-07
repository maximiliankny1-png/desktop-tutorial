-- v1.8.1: rated games that end before each side has made 5 moves (10 plies) are not rated, however they end
-- (resignation, timeout, disconnect claim, a quick mate). Stops rating farming by instant resigns between friends.
-- Same rule as RATED_MIN_PLY in supabase/functions/_shared/rules.ts; enforced here so no caller can skip it.
alter table public.games add column too_short boolean not null default false;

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
    insert into public.ratings (user_id, tclass, rating, rd, vol, games, updated_at)
    values (g.white_id, g.tclass, (p_white ->> 'rating')::float8, (p_white ->> 'rd')::float8, (p_white ->> 'vol')::float8, 1, now())
    on conflict (user_id, tclass) do update set rating = excluded.rating, rd = excluded.rd, vol = excluded.vol,
      games = public.ratings.games + 1, updated_at = now();
  end if;
  if g.rated and not g.too_short and g.status = 'finished' and p_black is not null and g.black_id is not null then
    insert into public.ratings (user_id, tclass, rating, rd, vol, games, updated_at)
    values (g.black_id, g.tclass, (p_black ->> 'rating')::float8, (p_black ->> 'rd')::float8, (p_black ->> 'vol')::float8, 1, now())
    on conflict (user_id, tclass) do update set rating = excluded.rating, rd = excluded.rd, vol = excluded.vol,
      games = public.ratings.games + 1, updated_at = now();
  end if;
  update public.presence set game_id = null where game_id = p_game;
  return true;
end $$;

revoke execute on function public.finish_game(uuid, text, text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.finish_game(uuid, text, text, jsonb, jsonb) to service_role;
