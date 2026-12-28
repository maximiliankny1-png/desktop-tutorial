const P = (light, dark) => ({ light, dark });
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const ground = P("#FFFFFF", "#1F1F1F"), ink = P("#361A0C", "#FFF0E5"), gray = P("#361A0CBF", "#FFF0E5B8");
const accent = P("#8C3A10", "#FFB587"), empty = P("#361A0C33", "#FFF0E533");
const t = (s, font, weight = "regular", o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
const START = [{ name: "Chess 67", percent: 0 }, { name: "Count to 15", percent: 0 }];

const settingsOf = ctx => ctx.settings ?? Object.fromEntries(Object.entries(widget.settings).map(([key, s]) => [key, s.default]));
const stepOf = ctx => +settingsOf(ctx).option || 5;
const clamp = v => Math.max(0, Math.min(100, Math.round(+v || 0)));

// The list comes from the chats (data.json). A tap on the widget wins until a chat sends a newer value.
function projects(ctx) {
  const list = ctx.state.feed?.projects?.length ? ctx.state.feed.projects : START;
  return list.slice(0, 20).map(p => {
    const tap = ctx.state.set[p.name], sent = Date.parse(p.at) || 0, mine = tap && tap.at > sent;
    return { name: String(p.name), pct: clamp(mine ? tap.v : p.percent), at: mine ? tap.at : sent };
  });
}
// The project that changed last: Lock Screen and control.
const latest = ctx => projects(ctx).reduce((a, b) => (b.at > a.at ? b : a));
const find = (ctx, name) => projects(ctx).find(p => p.name === name) ?? latest(ctx);
const put = (ctx, name, v) => { ctx.state.set[name] = { v: clamp(v), at: ctx.now }; };

const bar = (p, o) => Progress({ value: p.pct, total: 100, tint: accent, accentable: true, ...o });
const minus = p => Button({ action: "remove", args: { name: p.name }, hidden: p.pct <= 0 }, Icon("minus", { label: "Remove progress", font: 17, weight: "semibold", color: ink, width: 32, height: 32, border: { color: empty, width: 1 }, clip: "circle" }));
const plus = (ctx, p, o) => Button({ action: p.pct >= 100 ? "reset" : "add", args: { name: p.name } },
  HStack({ height: 32, background: ink, clip: "capsule", padding: { horizontal: 6 }, ...o },
    p.pct >= 100 ? Icon("arrow-counter-clockwise", { font: 17, weight: "semibold", color: ground, label: "Start over" }) : t("+" + stepOf(ctx) + "%", 13, "semibold", { color: ground, label: "Add progress" })));

const row = (ctx, p, h) => HStack({ id: p.name, spacing: 8, height: h, maxWidth: "infinity" },
  VStack({ align: "leading", spacing: 6, maxWidth: "infinity", frameAlign: "leading" },
    HStack({ spacing: 6 }, t(p.name, 13, "semibold", { maxWidth: "infinity", frameAlign: "leading" }), t(p.pct + "%", 13, "bold", { contentTransition: "numericText" })),
    bar(p)),
  minus(p), plus(ctx, p, { width: 52, padding: { horizontal: 4 } }));

const card = (ctx, p, h) => VStack({ id: p.name, align: "leading", spacing: 1, height: h, maxWidth: "infinity" },
  t(p.name, 15, "semibold", { minScale: 0.87, maxWidth: "infinity", frameAlign: "leading" }),
  t(p.pct + "%", 28, "bold", { contentTransition: "numericText", accentable: true }),
  bar(p),
  Spacer({ minLength: 0 }),
  HStack({ spacing: 8, maxWidth: "infinity" }, minus(p), plus(ctx, p, { maxWidth: "infinity" })));

const header = (label = "Claude projects") => Header({ height: 32 }, t(label, 17, "semibold", { maxWidth: "infinity", frameAlign: "leading", minScale: 0.8 }));
const root = { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, design: "rounded", padding: { top: 0, leading: 4, trailing: 4, bottom: 4 }, ...FULL };

widget = {
  layout: 2,
  settings: { option: { title: "Step (%)", type: "list", choices: ["1", "5", "10"], default: "5" } },
  initialState: { feed: null, set: {} },
  refreshMinutes: 60,
  async load(ctx) { const d = storage.get("data", null); if (d) ctx.state.feed = d; },
  actions: {
    add(ctx, a) { const p = find(ctx, a?.name); put(ctx, p.name, p.pct + stepOf(ctx)); },
    remove(ctx, a) { const p = find(ctx, a?.name); put(ctx, p.name, p.pct - stepOf(ctx)); },
    reset(ctx, a) { const p = find(ctx, a?.name); put(ctx, p.name, 0); },
  },
  render(ctx) {
    const f = ctx.family, list = projects(ctx), H = ctx.height;
    const rows = n => { const h = Math.floor((H - 68) / n); return List({ id: "projects", spacing: 0 }, header(), list.map(p => row(ctx, p, h))); };
    if (f === "small") return VStack(root, List({ id: "projects", spacing: 0 }, header("Claude"), list.map(p => card(ctx, p, 94))));
    if (f === "medium") return VStack(root, rows(2));
    const avg = Math.round(list.reduce((s, p) => s + p.pct, 0) / list.length);
    const hero = (w, o) => VStack({ align: "leading", spacing: 4, width: w },
      t("All Claude projects", 17, "semibold"), t(avg + "%", 48, "bold", { accentable: true, contentTransition: "numericText" }),
      Dots({ data: Array.from({ length: 20 }, (_, i) => (avg >= (i + 1) * 5 ? 1 : 0)), gap: 0.25, shape: "rounded", color: accent, empty, label: "Average of all projects", width: w, ...o }));
    const listed = h => List({ id: "projects", spacing: 0 }, header(), list.map(p => row(ctx, p, h)));
    const wide = { ...root, padding: { top: 4, leading: 4, trailing: 4, bottom: 4 } };
    if (f === "large") return VStack({ ...wide, spacing: 8, align: "leading" }, hero(302, { columns: 10, height: 54 }), listed(52));
    if (f === "extraLarge") return VStack({ ...wide, spacing: 12, align: "leading" }, hero(302, { columns: 5, height: 226 }), listed(56));
    return HStack({ ...wide, spacing: 32, align: "top" }, hero(335, { columns: 5, height: 232 }), VStack({ width: 335, maxHeight: "infinity" }, listed(56)));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const p = latest(ctx); return Gauge({ value: p.pct, min: 0, max: 100, valueLabel: p.pct + "%", label: p.name, style: "circularCapacity" }); },
    rectangular: ctx => { const p = latest(ctx); return VStack({ align: "leading", spacing: 3, maxWidth: "infinity", frameAlign: "leading" },
      Text(p.name, { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(p.pct + "% done", { font: 15, lineLimit: 1 }),
      Progress({ value: p.pct, total: 100 })); },
    inline: ctx => { const p = latest(ctx); return Text(p.name.slice(0, 14) + " " + p.pct + "%", { lineLimit: 1 }); },
  },
  control: ctx => { const p = latest(ctx); return { title: "Add progress", value: (p.name + " " + p.pct + "%").length <= 14 ? p.name + " " + p.pct + "%" : p.pct + "% done", icon: "plus", action: "add" }; },
};
