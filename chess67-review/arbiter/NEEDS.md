# What the Chess 67 builder needs to add (for Chess67 Arbiter)

Chess67 Arbiter is a local admin app on the developer's PC (see `PLAN.md`). It doesn't change `chess67/` or add migrations.

**Updated 13 Dec 2026, after v1.9 (`20261212120000_v190_plus.sql`):** Arbiter works with v1.9 as it is. Nothing below blocks it.

## Already done by v1.9 (checked)

- Codes hashed as `sha256(upper(btrim(code)))` (`private.promo_hash`). Arbiter creates codes through `promo_create`, so the hash always matches. It also re-checks the stored hash after each create.
- `promo_codes.disabled`, and `redeem_promo` refuses disabled codes.
- Each redemption's Plus entry can be found: `subscriptions.external_id = '<code_id>:<user_id>'`.
- Plus ends on time without Arbiter: `has_plus` / `my_plus` / `get_profile` check `current_period_end` live, and `c67-plus-flags` (pg_cron, hourly) refreshes `profiles.is_plus`.
- `service_role` has the grants Arbiter needs on `promo_codes`, `promo_redemptions` and `subscriptions`. The promo tables and `promo_*` functions are closed to `anon` and `authenticated`.
- Revoke reaches the app: Arbiter sets `status = 'ended'` and `current_period_end = now()`, the trigger clears `is_plus`, and `my_plus()` is false at once.

## Nice to have (small, later)

1. **Dashes in codes:** `promo_hash` keeps inner dashes and spaces. Codes made by `scripts/promo.mjs` (`XXXXX-XXXXX`) must be typed with the dash, or they're "invalid". Arbiter's codes have no dashes, so they're not affected. Fix: `upper(regexp_replace(p_code, '[\s-]', '', 'g'))` in `promo_hash`, then re-hash existing codes or make `promo.mjs` drop the dash.
2. **A `grant` source:** Plus given without a code is stored as `source = 'promo'`, `external_id = 'grant:<uuid>'`, because the `source` check only allows paddle/play/promo/dev. Adding `'grant'` to the check would make it clearer in SQL. Arbiter can switch over in one line (`db.mjs`).
3. **A `note` column on `subscriptions`:** a gift's note ("friend", "developer") is kept only in Arbiter's local log for now.
4. **Expired rows stay `active`:** the hourly job updates `is_plus` but leaves `status = 'active'` on promo rows past their end. It's harmless (every check uses the end date), and Arbiter's Expired tab can switch them to `ended`. If you'd rather the server tidy them, add `update subscriptions set status = 'ended' where source in ('promo','dev') and status = 'active' and current_period_end < now()` to `refresh_plus_flags`.
