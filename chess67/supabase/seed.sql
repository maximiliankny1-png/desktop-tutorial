-- Chess 67 test data. Accounts can only be created through Supabase Auth (sign-up), so the test scripts make their own
-- throw-away players on the chess67-dev project and delete them at the end:
--   node scripts/test-v180-backend.mjs   (RLS + edge functions)
--   node scripts/test-v180-e2e.mjs       (two browsers, Playwright)
-- Nothing to seed in the database itself (the username word lists come with the migration).
select 1;
