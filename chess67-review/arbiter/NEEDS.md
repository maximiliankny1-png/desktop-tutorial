# What the Chess 67 builder needs to add (for Chess67 Arbiter)

Chess67 Arbiter is a local admin app on the developer's PC (see `PLAN.md`). It doesn't change `chess67/` or add migrations itself. These are the things v1.9 (or a v1.9.x migration) needs so Arbiter can work. If v1.9 already does an item, tick it and note the real name.

## Must have

1. **One hash rule for codes.** `redeem_promo(code)` normalises the code as uppercase with everything but `A-Z 0-9` removed, then compares `encode(digest(<normalised>, 'sha256'), 'hex')` with `promo_codes.code_hash` (`pgcrypto`). Arbiter stores codes the same way.
   - Test vector: `k7pm-qx4r-9twa` → normalised `K7PMQX4R9TWA` → sha256 hex of that string. Both sides must agree.
2. **`promo_codes` columns** (Part G plus what Arbiter needs): `id`, `code_hash` (unique), `code_hint` (first 4 characters, so a list can tell codes apart), `plus_days` (int, null = forever), `max_uses`, `expires_at` (null = never), `note`, `disabled` (bool, default false), `created_at`. `redeem_promo` must refuse disabled codes.
3. **`promo_redemptions`:** `id`, `code_id`, `user_id`, `redeemed_at`, and `subscription_id` (the Plus entry it created), so revoking from a code's detail view hits the right entry.
4. **`subscriptions`:**
   - `source` allows `'grant'` as well as `promo`, `paddle` and `play` (Arbiter gives Plus without a code).
   - It has a `note` column (for "developer", "friend").
   - An end date column (`current_period_end`, null = forever) and a `status` that includes `active`, `expired` and `revoked`.
   - Several rows per user are allowed: a user has Plus if **any** row is active and its end is null or in the future. If v1.9 keeps one row per user instead, say so here, and Arbiter will update that row instead of adding one.
5. **Plus ends on time without Arbiter:**
   - The Plus check in `get_profile` and the client uses the end date (`status = 'active' and (end is null or end > now())`), not only `status`. Then Plus stops at the right second even before any job runs.
   - A scheduled job (`pg_cron`, hourly) sets `status = 'expired'` on active rows whose end has passed. Only `promo` and `grant` rows; Paddle and Play keep being set by their webhooks.
6. **Grants for the service role:** if v1.8.3's grants migration revoked default privileges, give `service_role` `select, insert, update` on `promo_codes`, `promo_redemptions` and `subscriptions`, and `select` on `profiles`. Still **no** grants for `anon` and `authenticated` on the promo tables.
7. **Revoke reaches the app:** after Arbiter sets a row to `revoked`, the app must lose Plus on its next profile refresh (app start, foreground, or a Plus-gated action). Please confirm how soon that is.

## Nice to have

8. Indexes: `promo_redemptions(code_id)`, `promo_redemptions(user_id)`, `subscriptions(user_id)`.
9. Use the new Supabase **secret key** (`sb_secret_...`) for Arbiter, separate from any key edge functions use, so it can be rotated on its own.
10. A one-line note in `SESSION_HANDOFF` that promo codes are managed with Chess67 Arbiter, which lives on the developer's PC outside the repo.
