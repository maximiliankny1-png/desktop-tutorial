const P = (light, dark) => ({ light, dark });
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const DAY = 86400000;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => { const p = {}; for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(new Date(when))) p[type] = +value; return Date.UTC(p.year, p.month - 1, p.day) / DAY; };
const sayDay = (day, locale, options) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const ground = P("#FFBFDC", "#3E162B"), ink = P("#331123", "#FFECF4"), gray = P("#331123BF", "#FFECF4B8");
const accent = P("#800953", "#FFA9D2"), empty = P("#33112333", "#FFECF433");
const t = (s, font, weight = "regular", o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });

const settingsOf = ctx => ctx.settings ?? Object.fromEntries(Object.entries(widget.settings).map(([key, s]) => [key, s.default]));
const nameOf = ctx => (settingsOf(ctx).title || "").trim();
const stepOf = ctx => +settingsOf(ctx).option || 5;
const pctOf = ctx => ctx.state.pct[nameOf(ctx)] ?? 0;

function setPct(ctx, value) {
  const s = ctx.state, k = nameOf(ctx), v = Math.max(0, Math.min(100, value)), today = dayOf(ctx.now, ctx.timeZone);
  s.pct[k] = v;
  s.log[k] = [...(s.log[k] ?? []).filter(e => e[0] !== today), [today, v]].slice(-30);
}

// The value at the end of each of the last n days. null before the first entry.
function history(ctx, n) {
  const log = ctx.state.log[nameOf(ctx)] ?? [], today = dayOf(ctx.now, ctx.timeZone);
  return Array.from({ length: n }, (_, i) => {
    const day = today - n + 1 + i, past = log.filter(e => e[0] <= day);
    return { day, v: past.length ? past[past.length - 1][1] : null };
  });
}

// 20 blocks, 5% each. A block in progress is paler.
const blocks = (pct, columns, o) => Dots({ data: Array.from({ length: 20 }, (_, i) => { const f = Math.max(0, Math.min(1, (pct - i * 5) / 5)); return f === 0 ? 0 : f === 1 ? 1 : 0.45; }), columns, gap: 0.25, shape: "rounded", color: accent, empty, accentable: true, label: pct + "% done", ...o });

const plus = (ctx, o) => pctOf(ctx) >= 100
  ? Button({ action: "reset" }, HStack({ spacing: 6, height: 36, background: ink, clip: "capsule", padding: { horizontal: 8 }, ...o }, Icon("arrow-counter-clockwise", { font: 17, weight: "semibold", color: ground, label: "Start over" }), t("Reset", 15, "semibold", { color: ground })))
  : Button({ action: "add" }, HStack({ height: 36, background: ink, clip: "capsule", padding: { horizontal: 8 }, ...o }, t("+" + stepOf(ctx) + "%", 15, "semibold", { color: ground })));
const minus = ctx => Button({ action: "remove", hidden: pctOf(ctx) <= 0 }, Icon("minus", { label: "Remove progress", font: 17, weight: "semibold", color: ink, width: 36, height: 36, border: { color: empty, width: 1 }, clip: "circle" }));

const title = (ctx, font = 15) => t(nameOf(ctx) || "My project", font, "semibold", { minScale: 0.87, maxWidth: "infinity", frameAlign: "leading" });
const number = (ctx, font) => t(pctOf(ctx) + "%", font, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.8 });
const left = ctx => (pctOf(ctx) >= 100 ? "Finished" : 100 - pctOf(ctx) + "% to go");

// Columns for the last days: a day with no entry is a dot.
const bars = (ctx, n, width, h) => {
  const days = history(ctx, n), slot = width / n, w = Math.min(20, Math.round(slot * 0.55));
  return HStack({ spacing: 0, align: "bottom" }, days.map((d, i) => ZStack({ width: slot, height: h, align: "bottom", label: sayDay(d.day, ctx.locale, { month: "short", day: "numeric" }) + ", " + (d.v ?? 0) + "%" },
    Capsule({ fill: d.v > 0 ? accent : empty, width: w, height: Math.max(w, (d.v ?? 0) / 100 * h) }))));
};
const weekdays = (ctx, n, width) => HStack({ spacing: 0 }, history(ctx, n).map(d => t(sayDay(d.day, ctx.locale, { weekday: "narrow" }), 13, "regular", { color: gray, width: width / n })));

const root = { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, design: "rounded", padding: 4, ...FULL };

widget = {
  layout: 2,
  settings: {
    title: { title: "Project name", type: "text", default: "" },
    option: { title: "Step (%)", type: "list", choices: ["1", "5", "10"], default: "5" },
  },
  initialState: { pct: {}, log: {} },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    add(ctx) { setPct(ctx, pctOf(ctx) + stepOf(ctx)); },
    remove(ctx) { setPct(ctx, pctOf(ctx) - stepOf(ctx)); },
    reset(ctx) { setPct(ctx, 0); },
  },
  render(ctx) {
    const f = ctx.family, W = ctx.width, pct = pctOf(ctx), gap = () => Spacer({ minLength: 4 });
    if (f === "small") return VStack({ ...root, spacing: 0, align: "leading" },
      title(ctx), number(ctx, 34), gap(),
      blocks(pct, 10, { width: 122, height: 24 }), gap(),
      HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, minus(ctx), plus(ctx, { maxWidth: "infinity" })));
    if (f === "medium") return VStack({ ...root, spacing: 0, align: "leading" },
      HStack({ spacing: 8, align: "top" },
        VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, title(ctx), HStack({ spacing: 8, align: "bottom" }, number(ctx, 34), t(left(ctx), 15, "regular", { color: gray, padding: { bottom: 6 } }))),
        HStack({ spacing: 8, margin: { top: -4, trailing: -4 } }, minus(ctx), plus(ctx, { width: 100 }))),
      gap(),
      blocks(pct, 10, { width: 302, height: 54 }));
    const tall = f === "extraLarge", wide = f === "extraWide";
    const head = w => VStack({ align: "leading", spacing: 0, width: w },
      title(ctx, 17), number(ctx, 48), t(left(ctx), 15, "regular", { color: gray }));
    const controls = w => HStack({ spacing: 8, width: w + 8, margin: { horizontal: -4, bottom: -4 } }, minus(ctx), plus(ctx, { maxWidth: "infinity", height: 40 }));
    const week = w => VStack({ align: "leading", spacing: 6 }, t("Last 7 days", 13, "semibold"), bars(ctx, 7, w, 56), weekdays(ctx, 7, w));
    if (wide) return HStack({ ...root, spacing: 32, align: "top" },
      VStack({ align: "leading", spacing: 0, width: 335, maxHeight: "infinity" }, head(335), gap(), blocks(pct, 5, { width: 180, height: 144 }), gap(), controls(335)),
      VStack({ align: "leading", spacing: 0, width: 335, maxHeight: "infinity" }, week(335), gap(), t("Last 30 days", 13, "semibold"), Spacer({ minLength: 8 }), bars(ctx, 30, 335, 150)));
    return VStack({ ...root, spacing: 0, align: "leading" },
      head(302), gap(),
      blocks(pct, 10, { width: 302, height: 56 }), gap(),
      week(302), gap(),
      tall ? [t("Last 30 days", 13, "semibold"), Spacer({ minLength: 8 }), bars(ctx, 30, 302, 130), gap()] : null,
      controls(302));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => Gauge({ value: pctOf(ctx), min: 0, max: 100, valueLabel: pctOf(ctx) + "%", label: "Project progress", style: "circularCapacity" }),
    rectangular: ctx => VStack({ align: "leading", spacing: 3, maxWidth: "infinity", frameAlign: "leading" },
      Text(nameOf(ctx) || "My project", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(pctOf(ctx) + "% done", { font: 15, lineLimit: 1 }),
      Progress({ value: pctOf(ctx), total: 100 })),
    inline: ctx => Text("Project " + pctOf(ctx) + "% done"),
  },
  control: ctx => ({ title: "Add progress", value: pctOf(ctx) + "% done", icon: "plus", action: "add" }),
};
