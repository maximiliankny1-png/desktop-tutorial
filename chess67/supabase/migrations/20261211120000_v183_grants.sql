-- v1.8.3: explicit grants for the API roles.
-- The production project was created with Supabase's newer defaults, which no longer grant objects in `public` to
-- `authenticated` / `service_role` automatically (the dev project still does). On production that left every RPC except
-- check_username callable only by postgres: get_profile failed with "permission denied", so the signed-in profile never
-- loaded (the country picker snapped back to "None", the name showed "..."), and friends, challenges, presence and the
-- queue failed the same way. service_role had no SELECT/INSERT/UPDATE on the tables (the edge functions: moves, game
-- actions, delete account) and nobody could use the sequences (chat messages, reports).
-- Everything below is idempotent and matches what the dev project already has.

grant usage on schema public to authenticated, service_role;

-- RPCs: signed-in players call them; the three server-only ones stay with service_role
grant execute on all functions in schema public to authenticated, service_role;
revoke execute on function public.signin_attempt(text, text), public.email_for_username(text),
  public.finish_game(uuid, text, text, jsonb, jsonb) from authenticated;
grant execute on function public.check_username(text) to anon;

-- the edge functions use the service role (RLS is bypassed, table privileges are not)
grant select, insert, update, delete on all tables in schema public to service_role;

-- identity columns: game_chat.id, reports.id (the column-level INSERT grants to authenticated stay as they are)
grant usage, select on all sequences in schema public to authenticated, service_role;

-- objects added later get the same, so production can't drift from dev again
alter default privileges in schema public grant execute on functions to authenticated, service_role;
alter default privileges in schema public grant select, insert, update, delete on tables to service_role;
alter default privileges in schema public grant usage, select on sequences to authenticated, service_role;
