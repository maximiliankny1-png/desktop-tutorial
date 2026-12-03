// Interface languages (v1.5). Only the UI is translated: courses, lessons, exams, videos, opening names, puzzle
// themes, chess notation and the coaches' speech stay as they are.
//
// - Keys are the English text itself: t("Play Sev"), t("Rating {rating}", { rating }). src/locales/en.json is
//   generated from the t("...") calls (scripts/i18n-extract.mjs); every other locale must have the same keys and
//   placeholders (scripts/i18n-check.mjs, part of `npm test`).
// - Plurals use ICU syntax with the language's own rules (Intl.PluralRules):
//   "{count, plural, one {# day} other {# days}}"
// - The chosen locale (public/locales/<code>.json) is loaded before the app's modules are imported (src/main.tsx),
//   so module-level labels can use t() too; changing the language reloads the app. Only that one file is fetched
//   (not all 40 on the first visit); the service worker keeps it.
// - Arabic, Hebrew, Persian and Urdu run right-to-left (dir="rtl"); the board, move list and notation stay LTR.

export interface LanguageInfo {
  code: string;
  /** the language's own name */
  name: string;
  rtl?: boolean;
}

/** UI languages, each in its own name. English is the source. */
export const LANGUAGES: LanguageInfo[] = [
  { code: "en", name: "English" },
  { code: "ar", name: "العربية", rtl: true },
  { code: "bg", name: "Български" },
  { code: "bn", name: "বাংলা" },
  { code: "cs", name: "Čeština" },
  { code: "da", name: "Dansk" },
  { code: "de", name: "Deutsch" },
  { code: "el", name: "Ελληνικά" },
  { code: "es", name: "Español" },
  { code: "et", name: "Eesti" },
  { code: "fa", name: "فارسی", rtl: true },
  { code: "fi", name: "Suomi" },
  { code: "fr", name: "Français" },
  { code: "he", name: "עברית", rtl: true },
  { code: "hi", name: "हिन्दी" },
  { code: "hr", name: "Hrvatski" },
  { code: "hu", name: "Magyar" },
  { code: "id", name: "Bahasa Indonesia" },
  { code: "it", name: "Italiano" },
  { code: "ja", name: "日本語" },
  { code: "ko", name: "한국어" },
  { code: "lt", name: "Lietuvių" },
  { code: "ms", name: "Bahasa Melayu" },
  { code: "nb", name: "Norsk bokmål" },
  { code: "nl", name: "Nederlands" },
  { code: "pl", name: "Polski" },
  { code: "pt-BR", name: "Português (Brasil)" },
  { code: "pt-PT", name: "Português (Portugal)" },
  { code: "ro", name: "Română" },
  { code: "ru", name: "Русский" },
  { code: "sk", name: "Slovenčina" },
  { code: "sl", name: "Slovenščina" },
  { code: "sr", name: "Српски" },
  { code: "sv", name: "Svenska" },
  { code: "th", name: "ไทย" },
  { code: "tr", name: "Türkçe" },
  { code: "uk", name: "Українська" },
  { code: "ur", name: "اردو", rtl: true },
  { code: "vi", name: "Tiếng Việt" },
  { code: "zh-Hans", name: "简体中文" },
  { code: "zh-Hant", name: "繁體中文" },
];

let dict: Record<string, string> = {};
let current = "en";
let plural = new Intl.PluralRules("en");

/** the language in use (a code from LANGUAGES) */
export const currentLanguage = () => current;
export const isRtl = () => !!LANGUAGES.find((l) => l.code === current)?.rtl;

/** best supported locale for a BCP 47 tag (navigator.languages entry) */
export function matchLanguage(tag: string): string | null {
  const t = tag.toLowerCase();
  const exact = LANGUAGES.find((l) => l.code.toLowerCase() === t);
  if (exact) return exact.code;
  if (t.startsWith("zh")) return /(tw|hk|mo|hant)/.test(t) ? "zh-Hant" : "zh-Hans";
  if (t.startsWith("pt")) return t.includes("pt-pt") || t === "pt-pt" ? "pt-PT" : "pt-BR";
  if (t === "no" || t.startsWith("nb") || t.startsWith("nn") || t.startsWith("no-")) return "nb";
  if (t.startsWith("iw")) return "he";
  if (t.startsWith("in")) return "id";
  const base = t.split("-")[0];
  return LANGUAGES.find((l) => l.code.toLowerCase() === base)?.code ?? null;
}

/** "auto" -> the first of the device's languages we support, else English */
export function resolveLanguage(setting: string | undefined): string {
  if (setting && setting !== "auto" && LANGUAGES.some((l) => l.code === setting)) return setting;
  const tags = typeof navigator !== "undefined" ? (navigator.languages?.length ? navigator.languages : [navigator.language]) : [];
  for (const tag of tags) {
    const m = tag && matchLanguage(tag);
    if (m) return m;
  }
  return "en";
}

/** Load the chosen locale (before the app's modules are imported). Falls back to English on any error. */
export async function initI18n(): Promise<void> {
  let setting: string | undefined;
  try {
    setting = JSON.parse(localStorage.getItem("c67:settings") || "{}").language;
  } catch {
    /* default */
  }
  const code = resolveLanguage(setting);
  current = code;
  if (code !== "en") {
    try {
      const r = await fetch(`/locales/${code}.json`);
      if (r.ok) dict = await r.json();
      else current = "en";
    } catch {
      current = "en";
    }
  }
  plural = new Intl.PluralRules(current === "en" ? "en" : current);
  const root = document.documentElement;
  root.lang = current;
  root.dir = isRtl() ? "rtl" : "ltr";
}

/** ICU-lite: {name} and {name, plural, =0 {...} one {...} few {...} other {...}} with # = the number */
function format(s: string, vars?: Record<string, string | number>): string {
  if (!vars || !s.includes("{")) return s;
  let out = "";
  let i = 0;
  while (i < s.length) {
    const open = s.indexOf("{", i);
    if (open < 0) {
      out += s.slice(i);
      break;
    }
    out += s.slice(i, open);
    // find the matching brace
    let depth = 0;
    let j = open;
    for (; j < s.length; j++) {
      if (s[j] === "{") depth++;
      else if (s[j] === "}" && --depth === 0) break;
    }
    const body = s.slice(open + 1, j);
    const comma = body.indexOf(",");
    if (comma < 0) {
      const v = vars[body.trim()];
      out += v === undefined ? `{${body}}` : String(v);
    } else {
      const name = body.slice(0, comma).trim();
      const rest = body.slice(comma + 1);
      const n = Number(vars[name]);
      const kind = rest.slice(0, rest.indexOf(",")).trim();
      if (kind === "plural") {
        const options = rest.slice(rest.indexOf(",") + 1);
        const forms: Record<string, string> = {};
        const re = /\s*(=\d+|zero|one|two|few|many|other)\s*\{/g;
        let m: RegExpExecArray | null;
        while ((m = re.exec(options))) {
          let d = 1;
          let k = re.lastIndex;
          for (; k < options.length && d; k++) {
            if (options[k] === "{") d++;
            else if (options[k] === "}") d--;
          }
          forms[m[1]] = options.slice(re.lastIndex, k - 1);
          re.lastIndex = k;
        }
        const pick = forms[`=${n}`] ?? forms[plural.select(n)] ?? forms.other ?? "";
        out += format(pick.replace(/#/g, new Intl.NumberFormat(current).format(n)), vars);
      } else out += String(vars[name] ?? "");
    }
    i = j + 1;
  }
  return out;
}

/** Marks an English UI string for extraction without translating it yet (translate where it's shown with t()). */
export const tx = (s: string) => s;

/** Translate a UI string (the English text is the key). */
export function t(key: string, vars?: Record<string, string | number>): string {
  return format(dict[key] ?? key, vars);
}
