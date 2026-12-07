// v1.8 legal pages: writes public/privacy/, public/terms/ and public/legal/ (static HTML, readable without the app,
// English only, as the v1.8 prompt allows). Run after editing: node scripts/legal-pages.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const UPDATED = "7 December 2026";
const PROVIDER = {
  name: "Maximilian Kny",
  address: ["ul. San Stefano 22A", "1504 Sofia", "Bulgaria"],
  email: "chess67support@gmail.com",
};

const page = (title, body) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title} · Chess 67</title>
<meta name="robots" content="index, follow">
<link rel="icon" href="/favicon.ico" sizes="any">
<style>
  :root { color-scheme: light dark; --bg:#fff; --s1:#f4f4f6; --line:#e4e4ea; --ink:#18181c; --muted:#55555f; --hi:#ffd23f; }
  @media (prefers-color-scheme: dark) { :root { --bg:#141418; --s1:#1d1d23; --line:#2d2d36; --ink:#f3f3f5; --muted:#c2c2ca; } }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--bg); color:var(--ink); font: 16px/1.6 Figtree, "Segoe UI", system-ui, -apple-system, sans-serif; }
  main { max-width: 720px; margin: 0 auto; padding: max(28px, env(safe-area-inset-top)) 20px 64px; }
  header { display:flex; align-items:center; gap:10px; margin-bottom: 28px; }
  header img { width:36px; height:36px; border-radius:9px; }
  header a { color:inherit; text-decoration:none; font-weight:800; font-size:18px; }
  h1 { font-size: 36px; line-height:1.15; letter-spacing:-0.5px; margin: 0 0 6px; }
  h1 span { background: linear-gradient(transparent 55%, var(--hi) 55%, var(--hi) 92%, transparent 92%); }
  h2 { font-size: 20px; margin: 30px 0 8px; }
  p, li { color: var(--ink); }
  .muted { color: var(--muted); font-size: 14px; }
  a { color: inherit; text-underline-offset: 2px; }
  .card { background: var(--s1); border-radius: 20px; padding: 18px 20px; margin: 16px 0; }
  nav.foot { margin-top: 40px; padding-top: 16px; border-top: 1px solid var(--line); display:flex; gap:18px; flex-wrap:wrap; font-size:14px; }
  ul { padding-left: 22px; }
</style>
</head>
<body>
<main>
<header><img src="/logo/app-icon-128.png" alt=""><a href="/">Chess 67</a></header>
${body}
<nav class="foot"><a href="/">Back to Chess 67</a><a href="/privacy/">Privacy policy</a><a href="/terms/">Terms of use</a><a href="/legal/">Legal notice</a></nav>
</main>
</body>
</html>
`;

const providerBlock = `<div class="card">
<b>${PROVIDER.name}</b><br>
${PROVIDER.address.join("<br>")}<br>
Email: <a href="mailto:${PROVIDER.email}">${PROVIDER.email}</a>
</div>`;

const privacy = page(
  "Privacy policy",
  `<h1><span>Privacy policy</span></h1>
<p class="muted">Last updated ${UPDATED}. In plain language, following the EU General Data Protection Regulation (GDPR).</p>

<h2>The short version</h2>
<ul>
<li>Without an account, Chess 67 keeps everything on your device. Nothing about you is sent to us.</li>
<li>With an account we store your email, username, games and progress, so you can play friends and use your progress on every device.</li>
<li>The data is stored with Supabase, in the EU.</li>
<li>No ads. We never sell or share your data, and there is no tracking or analytics.</li>
<li>You can delete your account at any time, in the app.</li>
</ul>

<h2>Who is responsible</h2>
<p>The controller of your data is:</p>
${providerBlock}
<p>Write to that address with any question or request about your data.</p>

<h2>What we store, and why</h2>
<p><b>Guest mode (no account):</b> lessons, puzzles, games and settings are saved only in your browser or app on this device. We don't receive them.</p>
<p><b>With an account</b> we store:</p>
<ul>
<li><b>Email address and password.</b> To sign you in and to let you reset your password. The password is stored only as a secure hash by our auth provider; we never see it. Other players never see your email.</li>
<li><b>Username, picture choice and country flag (optional).</b> So friends can find you. Your picture is one of the built-in pictures; you can't upload photos.</li>
<li><b>Online games.</b> The moves, times, results and rating changes of games you play online, so both players can review them and so your online rating can be worked out.</li>
<li><b>Friends, requests, blocks and challenges.</b> To run the friends and challenge features.</li>
<li><b>When you were last online.</b> So your friends can see you're online. People you blocked, and people who blocked you, never see it.</li>
<li><b>Your progress.</b> Lessons, puzzle rating and history, openings trainer, achievements, games against Sev and settings, so they follow you to your other devices.</li>
<li><b>Reports.</b> If you report a player, we keep your report (who, why, what you wrote) to look into it.</li>
<li><b>Sign-in attempts.</b> Your IP address and the name you tried to sign in with, for 10 minutes, to stop people guessing passwords.</li>
</ul>
<p>Legal bases: providing the account and the features you asked for (Art. 6(1)(b) GDPR); keeping the service safe and fair, i.e. sign-in limits and reports (our legitimate interest, Art. 6(1)(f) GDPR).</p>

<h2>Where it is stored</h2>
<p>Account data is stored by <b>Supabase</b> (Supabase Inc.), our hosting provider, on servers in the <b>European Union</b> (Ireland). Supabase processes the data only on our behalf, under a data processing agreement. Emails (account confirmation, password reset) are sent through Supabase. The website itself is delivered by <b>Cloudflare Pages</b>, which handles your IP address to show you the page. Lesson videos are embedded from YouTube and load only when you open a lesson; if you link a chess.com account, the app reads that account's public data from chess.com.</p>

<h2>How long we keep it</h2>
<ul>
<li>Your account data: until you delete your account.</li>
<li>Sign-in attempts: 10 minutes.</li>
<li>Reports: until they're dealt with, at most 12 months.</li>
<li>After you delete your account, finished online games stay for your opponents, but without your name or picture: you're shown as "deleted player". Backups at Supabase are overwritten within 7 days.</li>
</ul>

<h2>Deleting your account</h2>
<p>In the app: <b>More &gt; Account &gt; Delete account</b>. This deletes your profile, email, friends, challenges, online ratings and synced progress at once. You can also email us and we'll do it for you. The progress saved on your own device stays there until you remove the app or use Settings &gt; Reset all data.</p>

<h2>Your rights</h2>
<p>You can ask to see your data, correct it, delete it, limit how it is used, get a copy to take elsewhere, or object to its use. Write to <a href="mailto:${PROVIDER.email}">${PROVIDER.email}</a>. You can also complain to a data protection authority, for example the Bulgarian Commission for Personal Data Protection (<a href="https://www.cpdp.bg/" rel="noreferrer">cpdp.bg</a>) or the one where you live.</p>

<h2>Children</h2>
<p>You need to be at least 14 to create an account. If you're younger than 14, a parent or guardian must agree first (14 is the age of digital consent in Bulgaria). Guest mode needs no account and sends nothing to us.</p>

<h2>Cookies and storage</h2>
<p>We use no cookies for ads or tracking. The app saves your progress and, if you sign in, your sign-in session in your device's local storage. That's needed for the app to work.</p>

<h2>Changes</h2>
<p>If this policy changes, we update this page and the date at the top. Bigger changes are shown in the app.</p>`,
);

const terms = page(
  "Terms of use",
  `<h1><span>Terms of use</span></h1>
<p class="muted">Last updated ${UPDATED}.</p>
<p>Chess 67 is a free chess app run by ${PROVIDER.name} (see the <a href="/legal/">legal notice</a>). By creating an account you agree to these terms.</p>

<h2>Who can have an account</h2>
<p>You must be at least 14. If you're under 14, you need a parent's or guardian's permission. One account per person.</p>

<h2>Be respectful</h2>
<p>Many players are kids. No insults, harassment or hateful behaviour, and no offensive usernames. Use Block and Report if someone bothers you.</p>

<h2>No cheating</h2>
<p>In live games, play on your own: no chess engines, bots, other apps or help from other people. The app turns its own engine, hints and explorer off during live games; using another one is cheating too.</p>

<h2>Accounts can be closed</h2>
<p>We may close or limit accounts that break these rules, for example for cheating, abuse or an offensive name.</p>

<h2>The service</h2>
<p>Chess 67 is free and offered as it is. We do our best to keep it running and your data safe, but we can't promise it will always be available or free of errors, and we may change or stop features. Nothing in these terms limits rights you have by law as a consumer.</p>

<h2>Your data</h2>
<p>How we handle your data is explained in the <a href="/privacy/">privacy policy</a>.</p>

<h2>Contact</h2>
<p><a href="mailto:${PROVIDER.email}">${PROVIDER.email}</a>. These terms are governed by Bulgarian law.</p>`,
);

const legal = page(
  "Legal notice",
  `<h1><span>Legal notice</span></h1>
<p class="muted">Provider information under Art. 5 of the EU e-Commerce Directive (2000/31/EC) and the Bulgarian Electronic Commerce Act.</p>
${providerBlock}
<p>Chess 67 (the website chess-67.pages.dev and the Chess 67 apps) is a free, non-commercial project with no ads.</p>
<p>Responsible for the content: ${PROVIDER.name}, address as above.</p>
<p>Questions, data requests and reports: <a href="mailto:${PROVIDER.email}">${PROVIDER.email}</a>.</p>
<p class="muted">These pages are in English only.</p>`,
);

const root = new URL("../public/", import.meta.url);
for (const [dir, html] of [
  ["privacy", privacy],
  ["terms", terms],
  ["legal", legal],
]) {
  mkdirSync(new URL(dir + "/", root), { recursive: true });
  writeFileSync(new URL(dir + "/index.html", root), html);
}
console.log("wrote public/privacy, public/terms, public/legal");
