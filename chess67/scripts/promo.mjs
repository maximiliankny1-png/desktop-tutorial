// v1.9.0 Plus promo codes, for the developer only. Uses the SECRET key from a local env file that is never shipped
// (.env.local or .env, git-ignored): SUPABASE_SECRET_KEY=sb_secret_... (or SUPABASE_SERVICE_ROLE_KEY) and
// SUPABASE_URL (defaults to the production project). Codes are stored only as a sha-256 hash: the code is shown once,
// when it's created, and never again.
//   node scripts/promo.mjs create --days 30 --uses 10 --note testers [--code MYCODE] [--expires 2027-03-01]
//   node scripts/promo.mjs create --forever --uses 1 --note "friend"
//   node scripts/promo.mjs list
//   node scripts/promo.mjs disable <code or id>
// Add --dev to use the chess67-dev project instead of production.
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { randomBytes } from "node:crypto";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const env = {};
for (const f of [".env", ".env.local"]) {
  const p = join(root, f);
  if (!existsSync(p)) continue;
  for (const line of readFileSync(p, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const opt = (n) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const DEV = flag("dev");
const URL_ = DEV ? "https://mxjjwtahnrluwwtrosse.supabase.co" : env.SUPABASE_URL || "https://nklszmlsmtlrlhtniybf.supabase.co";
const KEY = (DEV ? env.SUPABASE_DEV_SECRET_KEY : null) || env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY;
if (!KEY) {
  console.error("No secret key: put SUPABASE_SECRET_KEY=sb_secret_... in .env.local (git-ignored). Dashboard > Project Settings > API Keys.");
  process.exit(1);
}
async function rpc(name, body) {
  const r = await fetch(`${URL_}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${name}: ${r.status} ${t}`);
  return t ? JSON.parse(t) : null;
}
/** readable codes: no 0/O/1/I/L */
export function newCode(len = 10) {
  const abc = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const b = randomBytes(len);
  let s = "";
  for (let i = 0; i < len; i++) s += abc[b[i] % abc.length];
  return `${s.slice(0, 5)}-${s.slice(5)}`;
}

const cmd = args[0];
if (cmd === "create") {
  const days = flag("forever") ? null : Number(opt("days") ?? 30);
  if (days !== null && !(days > 0)) throw new Error("--days must be > 0 (or use --forever)");
  const uses = Number(opt("uses") ?? 1);
  const code = (opt("code") ?? newCode()).toUpperCase();
  const expires = opt("expires") ? new Date(opt("expires")).toISOString() : null;
  const id = await rpc("promo_create", { p_code: code, p_days: days, p_uses: uses, p_expires: expires, p_note: opt("note") ?? null });
  console.log(`Created ${code}  (${days === null ? "Plus forever" : `${days} days of Plus`}, ${uses} use${uses === 1 ? "" : "s"}${expires ? `, until ${expires.slice(0, 10)}` : ""})  id ${id}`);
  console.log("The code itself is not stored: copy it now.");
} else if (cmd === "list") {
  const rows = await rpc("promo_list", {});
  if (!rows.length) console.log("No codes.");
  for (const r of rows)
    console.log(`${r.id}  ${r.days === null ? "forever" : r.days + "d"}  ${r.uses}/${r.max_uses} used  ${r.expires_at ? "expires " + r.expires_at.slice(0, 10) : "no expiry"}  ${r.disabled ? "DISABLED  " : ""}${r.note ?? ""}`);
} else if (cmd === "disable") {
  if (!args[1]) throw new Error("disable <code or id>");
  console.log((await rpc("promo_disable", { p_code: args[1] })) ? "Disabled." : "No such code.");
} else {
  console.log("Usage: node scripts/promo.mjs create --days 30 --uses 10 --note testers | create --forever | list | disable <code or id>  [--dev]");
}
