Chess 67 v1.8.0: accounts, friends, challenges and live games between players. This is the biggest change since launch. Work in a branch, build it in the order below, test each part before starting the next, and merge and release only when everything passes.

0. SETUP (ask the user before you start)
- Backend: Supabase (free tier: Auth, Postgres, Realtime, Edge Functions). Don't build your own login or password storage.
- The user creates the Supabase account and project themselves (region EU, e.g. Frankfurt). Ask them for:
  - the Project URL and the anon (public) key;
  - to run `npx supabase login` themselves in the terminal.
- Never ask for, print or commit the service_role key or any password. The service_role key lives only in Edge Function secrets.
- Keep everything in chess67/supabase/:
  - migrations;
  - edge functions;
  - seed data for local tests (`supabase start` with Docker if available, otherwise a separate free "chess67-dev" project).
- Put the URL and anon key in env (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY) and add a .env.example.
- Turn on Row Level Security on EVERY table. A table without RLS policies is a bug.
- Note in SESSION_HANDOFF: a free Supabase project pauses after 7 days without traffic.

1. ACCOUNTS
- Accounts are optional. Guest mode (everything local, like now) stays the default; you only need an account for friends, online games and sync.
- Sign up: username + email + password.
  - Username: 3-20 characters, a-z 0-9 _, unique ignoring case.
  - Block offensive names with a word list, and block reserved names (admin, sev, ellis, chess67, …).
  - Password: at least 8 characters; reject the most common passwords.
  - Email confirmation link, redirecting to https://chess-67.pages.dev/auth/callback. It must also work in the Android app and the Windows app (deep link or open in the browser, then return).
- Sign in: username OR email + password.
  - For usernames, an Edge Function `sign-in` looks up the email on the server and signs in there.
  - Never send emails to the client, and don't reveal whether a username exists: always say "Wrong username or password".
  - Rate limit: 5 tries per minute per IP and per username.
- Forgot password: by email. Also "Change password", "Change email" and "Sign out".
- "Delete account" in Settings (Google Play requires it). It deletes the profile, friends, challenges and personal data; finished games stay, with the player shown as "deleted player".
- Profile:
  - username;
  - avatar from a set of built-in avatars (no photo uploads for now, so there's nothing to moderate);
  - country flag (optional);
  - online ratings;
  - games played;
  - member since.
  - The local name and picture from 1.7.2 stay for offline use.

2. SYNC
- When signed in, sync progress to the account:
  - lessons;
  - puzzle rating and history;
  - openings trainer (chosen openings and review schedule);
  - achievements;
  - Sev games;
  - settings.
- On the first sign-in on a device that has guest progress, merge it: keep the best of each, never lose data. Show "Your progress from this device was added to your account".
- Offline first: the app works without internet and syncs when it's back online.

3. FRIENDS
- Add a friend by exact username (no browsing of all users). Requests: send, accept, decline, cancel.
- Friends list with online/offline status (Supabase Realtime presence) and a "Playing" badge.
- Remove friend, and Block. Someone you've blocked can't send you requests or challenges, and doesn't see you online.
- "Report" on a profile, with a reason. It saves a row in a reports table for the user to read in the Supabase dashboard.
- An invite link (https://chess-67.pages.dev/add/USERNAME) that opens the app, or the site, and sends a request. This is the main way friends will join.

4. CHALLENGES
- Challenge a friend:
  - time control (1+0, 3+0, 3+2, 5+0, 10+0, 15+10, 30+0);
  - colour (white, black, random);
  - rated or casual.
- The friend gets an in-app notification (a badge on Play plus a toast) and can accept or decline. A challenge expires after 10 minutes. One open challenge per pair of players.
- Also "Play a random opponent": a simple queue by time control, matching ratings within ±200 and widening over time. Keep it behind a flag if there are too few players; with friends first it's fine if this is basic.
- Push notifications for challenges are for later, not this version.

5. LIVE GAMES (anti-cheat by design)
- Game state lives on the server. A `games` table holds:
  - players and colours;
  - time control;
  - the move list (UCI);
  - the current FEN;
  - each player's remaining time in ms;
  - when the last move was made;
  - status and result.
- Moves go through an Edge Function `make-move`, which:
  - checks it's that player's turn and that the move is legal (chess.js on the server);
  - subtracts the time used, measured by the SERVER clock;
  - adds the increment;
  - detects mate, stalemate, the 50-move rule, threefold repetition and insufficient material.
- The client never writes to `games` directly (RLS: read for the two players and for finished games; no writes).
- Both clients get updates through Realtime. The clock shown is a countdown from the server values. When the opponent's time hits 0, `claim-timeout` checks it on the server.
- Also through edge functions:
  - resign;
  - offer, accept and decline a draw;
  - abort (allowed before each side has moved once);
  - takeback request (casual games only).
- Disconnects: show "Opponent disconnected" with a countdown. They can come back and continue. After 60 seconds without a connection, the one still online can claim the win, or a draw if the game is too short.
- Premoves stay on. Use the 1.7.2 rule: no piece animation in bullet.
- During a live game these are OFF and hidden:
  - the engine;
  - hints;
  - the eval bar;
  - the opening explorer;
  - Sev's chat;
  - Coach Ellis.
  Leaving the tab doesn't pause the clock.
- Chat: preset messages only ("Good luck!", "Have fun!", "Good game!", "Well played", "Thanks", "Oops"), and they can be muted. No free text in this version: many players are kids, and free text needs moderation.
- After the game:
  - Game Review works as for Sev games;
  - Rematch, which is a new challenge with colours swapped;
  - the game is saved to both players' history.
- Online rating: separate from the Sev rating and the puzzle rating, Glicko-2, 1200 to start, with "?" for the first 10 rated games.
  - Ratings are calculated only on the server, in the same function that ends the game.
  - Show a separate rating per time class: bullet, blitz, rapid.

6. SMALL FIXES CARRIED OVER
- Game Review on phone: the eval bar disappeared when the board went edge to edge. Add it back as a thin bar (about 6 px) above or below the board, without shrinking the board.

7. LEGAL (needed once there are accounts)
- A Privacy policy page (/privacy) in plain language. It covers:
  - what's stored (email, username, games, progress);
  - where it's stored (Supabase, EU region);
  - why;
  - how long it's kept;
  - deleting your account;
  - the email for questions;
  - no ads and no selling of data.
  Link it from sign-up, Settings and About.
- Terms of use (/terms): short.
  - Be respectful.
  - No cheating: no engines in live games.
  - Accounts can be closed for abuse.
  - Minimum age 13; users under 16 in the EU need a parent's OK.
- Impressum (/impressum): ask the user for the name and contact address to put in it. Don't invent one. Leave a clear TODO if they haven't answered.
- The sign-up checkbox reads "I agree to the Terms and Privacy policy". Don't pre-tick it.

8. QA + RELEASE
- Unit tests:
  - make-move (legal and illegal moves, wrong turn, clock and increment, every way a game can end);
  - Glicko-2;
  - username rules;
  - the merge of guest progress.
- RLS tests:
  - a player can't read someone else's email;
  - a player can't write to games;
  - a player can't see a blocked user's presence;
  - a player can't accept a challenge meant for someone else.
- End-to-end with Playwright, using two browser contexts as two users:
  - sign up;
  - sign in with username;
  - add friend;
  - challenge;
  - play a short game to mate;
  - a timeout game at 1+0;
  - a disconnect and reconnect;
  - the rematch;
  - delete the account.
- Screenshots at 375x812 and 1280x800, light and dark: sign-in, sign-up, friends, a challenge received, a live game, the end of a live game, profile.
- Add every new string to all 41 locales. Legal pages may stay English-only, with a note.
- Version 1.8.0, versionCode +1. Sign the APK, tag chess67-v1.8.0, release the APK and exe on GitHub, run `npm run deploy`, and deploy the migrations and edge functions to the production project.
- Add a CHECKLIST entry, and a SESSION_HANDOFF note saying which Supabase settings were changed in the dashboard by hand: auth redirect URLs, email templates, rate limits.
- At the end, tell the user in plain words:
  - what they have to do (e.g. set the Impressum details, check the confirmation email);
  - how to test with a friend.
