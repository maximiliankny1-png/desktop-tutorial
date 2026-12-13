# Paddle setup for Chess 67: guide for ChatGPT

**To ChatGPT:** paste this whole file into a new chat. I'm the developer of Chess 67, a chess learning app. Walk me through turning on real payments with Paddle one step at a time:
- Use short, simple steps and wait for me after each one.
- I'm 17 and not a payments expert, so explain words like "webhook" briefly the first time.
- Never ask me to paste secret keys into the chat. The API key and the webhook secret only go into the PowerShell command in step 6. A screenshot with a secret in it should be covered first.

## The app
- **Chess 67:** website https://chess-67.pages.dev, plus desktop apps and an Android APK downloaded from the website. **No Play Store.**
- **Plus subscription:** €2.99 per month or €19.99 per year. Paddle is the merchant of record: it sells to the customer, handles VAT and refunds, and pays me out.
- **Me:** I live in **Bulgaria**, and all my accounts are Bulgarian. Bulgaria uses the euro.
- **Backend:** Supabase.
  - Live project ref: `nklszmlsmtlrlhtniybf`
  - Test project ref: `mxjjwtahnrluwwtrosse`
- **Code location:** on my PC in `C:\Chess 67`.
- **Plus is switched off right now:** the database value `plus_live` is `false`.

## Already done (test mode, 13 Dec 2026)
- **Sandbox account:** sandbox-vendors.paddle.com, account name "Chess 67".
- **Product:** "Chess 67 Plus", tax category Standard digital goods.
  - Monthly price: €2.99 (`pri_01m9qjaqtefydprr65wg5fkhhw`)
  - Yearly price: €19.99 (`pri_01m9qjbzyb1e80j2ykf1rkj8c7`)
- **Client-side token:** created and stored in the app's test settings.
- **Webhook:** `https://mxjjwtahnrluwwtrosse.supabase.co/functions/v1/paddle-webhook`, with all `subscription.*` and `adjustment.*` events (11 in total).
- **Secrets on the test project:** the API key and webhook secret are set.
- **Default payment link:** `https://chess-67.pages.dev/`, and the domain shows "Checkout approved".
- **Public Plus page:** https://chess-67.pages.dev/plus shows prices, features, renewal, and links to Terms, Privacy, Refunds and the Legal notice. Paddle reviews this page.

## Steps to go live

0. **Before taking real money:** talk to a Bulgarian accountant (счетоводител). Ask:
   - whether I should register as a freelancer (свободна професия), a sole trader (ЕТ) or something else;
   - how to declare income paid out by Paddle, a foreign merchant of record;
   - what's different because I'm under 18 (a minor may need a parent's consent, or the account may have to be in a parent's name).
   Paddle may also require the account holder to be 18 or older. **Check this first.** If so, a parent may need to own the Paddle account.

1. **Create the real account** at vendors.paddle.com (not the sandbox):
   - What do you sell: "Digital products or SaaS" and "Mobile apps".
   - Business details: legal name, business type (sole trader / individual), lowest revenue band, website `chess-67.pages.dev`, app store link blank.

2. **Verification:** identity documents, business details and a website review.
   - Paddle checks the `/plus` page, Terms, Privacy, the refund policy and the Legal notice.
   - If Paddle asks for my own domain instead of `pages.dev`, the plan is to buy `playchess67.com` (Cloudflare Registrar, about $10 a year) and move the site there. Ask me before buying.

3. **Product and prices in the live account:**
   - Product "Chess 67 Plus", tax category Standard digital goods.
   - Price "Monthly", internal name "Plus monthly": €2.99, recurring monthly, tax "Included in price" if available, quantity min 1 / max 1.
   - Price "Yearly", internal name "Plus yearly": €19.99, recurring yearly, same settings.
   - Write down both live price IDs (`pri_...`).

4. **Developer tools.** In Paddle's new layout there's no menu for these, so use the direct links:
   - **Authentication** (`vendors.paddle.com/authentication-v2`):
     - **client-side token** (starts with `live_`, safe to share);
     - **API key** with read + write on everything. It's shown **once**, so copy it to Notepad.
   - **Notifications** (`vendors.paddle.com/notifications-v2`): new destination.
     - URL: `https://nklszmlsmtlrlhtniybf.supabase.co/functions/v1/paddle-webhook`
     - Usage: Platform.
     - Events: every `subscription.*` and both `adjustment.*` events.
     - Afterwards: ⋯, then Edit destination, then copy the **secret key**.
   - **Checkout settings**, then **Default payment link**: `https://chess-67.pages.dev/` (or the new domain). Save.
   - **Website approval:** the domain must show "Checkout approved".
   - **Customer portal:** leave it on.

5. **Public values:** put these into the app's live settings file `C:\Chess 67\.env.production`. These are fine to share:
   ```
   VITE_PADDLE_ENV=production
   VITE_PADDLE_CLIENT_TOKEN=live_...
   VITE_PADDLE_PRICE_MONTHLY=pri_...
   VITE_PADDLE_PRICE_YEARLY=pri_...
   ```

6. **Secret values:** these go into the live server. Run this in PowerShell; it asks for each secret, and I paste it in:
   ```powershell
   $w = Read-Host "Paste the Paddle webhook secret"; $k = Read-Host "Paste the Paddle API key"; cd "C:\Chess 67"; npx.cmd supabase secrets set --project-ref nklszmlsmtlrlhtniybf PADDLE_ENV=production "PADDLE_WEBHOOK_SECRET=$w" "PADDLE_API_KEY=$k"
   ```
   - Use `npx.cmd`, not `npx`, because PowerShell blocks `npx`.
   - The prompt "Set 3 secrets on project ... (not the linked project)?" is normal. Choose **Yes** with the arrow key, then press Enter.
   - Afterwards, delete the keys from Notepad.

7. **Rebuild the website** with the new public values. In PowerShell, in `C:\Chess 67`:
   ```powershell
   npm.cmd run deploy
   ```
   If that fails, ask Claude Code instead: "deploy the website with the new Paddle values in .env.production".

8. **Turn Plus on:** in the Supabase dashboard, open the live project `nklszmlsmtlrlhtniybf`, go to the SQL editor and run:
   ```sql
   update public.app_config set value = 'true' where key = 'plus_live';
   ```
   - Apps pick this up within about 30 minutes, or on their next start.
   - To turn Plus off again, run the same line with `'false'`.

9. **Test with real money once:**
   - Buy monthly Plus with my own card.
   - Check that the golden king and Plus show in the app.
   - Then cancel in the customer portal, and refund myself in Paddle (Transactions, then the transaction, then Refund).

## If something goes wrong
- **"transaction_default_checkout_url_not_set":** the default payment link (step 4) is missing.
- **Checkout opens but Plus never appears:** the webhook URL is wrong, events are missing, or the webhook secret wasn't set (step 6). In Paddle, the notification's "Logs" show whether Paddle got an error back.
- **"running scripts is disabled":** use `npx.cmd` / `npm.cmd` instead of `npx` / `npm`.
- **Anything about the app's code:** that's for Claude Code (in `C:\Chess 67`), not Paddle.
