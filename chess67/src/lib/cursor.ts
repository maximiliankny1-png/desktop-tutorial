// v1.11: controls lean toward the cursor. One pointermove listener for the whole app; every button within reach of
// the pointer moves a few pixels toward it on a soft spring, `[data-tilt]` surfaces turn toward it, and `[data-look]`
// faces look at it. Mouse only (never touch), off with reduced motion, and idle while the pointer is over a board.
//
// The offset is written to the CSS `translate` property, which stacks with the `transform` used for press feedback.

const LEAN = ".btn, .dock button, .sec-tabs button, .side-me, .plus-entry, .chip:is(button), .seg button, [data-lean]";
const REACH = 64; // px outside a control where it starts to notice the pointer
const REFRESH = 200; // ms between looking up the controls again while the pointer moves

interface Item {
  el: HTMLElement;
  // centre + half size at rest, in viewport px
  cx: number;
  cy: number;
  hw: number;
  hh: number;
  max: number;
  x: number;
  y: number;
}

const fine = typeof matchMedia !== "undefined" ? matchMedia("(hover: hover) and (pointer: fine)") : null;
const calm = typeof matchMedia !== "undefined" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
export const motionOff = () => !!calm?.matches || document.documentElement.classList.contains("reduce-motion");

const clamp = (v: number) => Math.max(-1, Math.min(1, v));

export function initCursor() {
  if (!fine) return;
  const items = new Map<HTMLElement, Item>();
  let px = -9999;
  let py = -9999;
  let raf = 0;
  let looked = 0;
  let tilt: { el: HTMLElement; x: number; y: number }[] = [];

  const refresh = (now: number) => {
    looked = now;
    const seen = new Set<HTMLElement>();
    document.querySelectorAll<HTMLElement>(LEAN).forEach((el) => {
      const r = el.getBoundingClientRect();
      const old = items.get(el);
      if (!r.width || r.bottom < -REACH || r.top > innerHeight + REACH) return;
      seen.add(el);
      const hw = r.width / 2;
      const hh = r.height / 2;
      // small controls move less, so a row of chips stays readable
      const max = Number(el.dataset.lean) || (el.classList.contains("btn") ? Math.min(9, 4 + r.width / 28) : 4);
      const cx = r.left + hw - (old?.x ?? 0);
      const cy = r.top + hh - (old?.y ?? 0);
      if (old) Object.assign(old, { cx, cy, hw, hh, max });
      else items.set(el, { el, cx, cy, hw, hh, max, x: 0, y: 0 });
    });
    for (const [el, it] of items)
      if (!seen.has(el)) {
        el.style.translate = "";
        it.x = it.y = 0;
        items.delete(el);
      }
    const turned = tilt;
    tilt = [...document.querySelectorAll<HTMLElement>("[data-tilt], [data-look]")].map((el) => turned.find((t) => t.el === el) ?? { el, x: 0, y: 0 });
  };

  const frame = () => {
    raf = 0;
    let moving = false;
    const gap = (it: Item) => Math.hypot(Math.max(Math.abs(px - it.cx) - it.hw, 0), Math.max(Math.abs(py - it.cy) - it.hh, 0));
    let closest = REACH;
    for (const it of items.values()) closest = Math.min(closest, gap(it));
    for (const it of items.values()) {
      const dx = px - it.cx;
      const dy = py - it.cy;
      const out = gap(it);
      // the closest control answers fully, its neighbours only a little: two buttons never meet at the pointer
      const near = out >= REACH || it.el.matches(":disabled") ? 0 : (1 - out / REACH) ** 1.3 * (out > closest ? 0.25 : 1);
      const tx = near * clamp(dx / it.hw) * it.max;
      const ty = near * clamp(dy / it.hh) * it.max * 0.8;
      if (!it.x && !it.y && !tx && !ty) continue;
      it.x += (tx - it.x) * 0.2;
      it.y += (ty - it.y) * 0.2;
      if (Math.abs(tx - it.x) + Math.abs(ty - it.y) < 0.04) {
        it.x = tx;
        it.y = ty;
      } else moving = true;
      it.el.style.translate = it.x || it.y ? `${it.x.toFixed(2)}px ${it.y.toFixed(2)}px` : "";
      if (out === 0) {
        // where the light sits on the control (design-v111.css, .btn.primary)
        it.el.style.setProperty("--gx", `${(((dx + it.hw) / (2 * it.hw)) * 100).toFixed(1)}%`);
        it.el.style.setProperty("--gy", `${(((dy + it.hh) / (2 * it.hh)) * 100).toFixed(1)}%`);
      }
    }
    for (const t of tilt) {
      const r = t.el.getBoundingClientRect();
      const away = px < -999;
      const tx = away ? 0 : clamp((px - (r.left + r.width / 2)) / (innerWidth / 2));
      const ty = away ? 0 : clamp((py - (r.top + r.height / 2)) / (innerHeight / 2));
      t.x += (tx - t.x) * 0.1;
      t.y += (ty - t.y) * 0.1;
      if (Math.abs(tx - t.x) + Math.abs(ty - t.y) > 0.004) moving = true;
      t.el.style.setProperty("--lx", t.x.toFixed(3));
      t.el.style.setProperty("--ly", t.y.toFixed(3));
    }
    if (moving) raf = requestAnimationFrame(frame);
  };
  const wake = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };
  const leave = () => {
    px = py = -9999;
    wake();
  };

  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse" || !fine.matches || motionOff()) return;
      // over a real board nothing around it may move
      if ((e.target as Element | null)?.closest?.(".board-outer")) return px > -999 ? leave() : undefined;
      px = e.clientX;
      py = e.clientY;
      if (performance.now() - looked > REFRESH) refresh(performance.now());
      wake();
    },
    { passive: true },
  );
  document.documentElement.addEventListener("pointerleave", leave);
  window.addEventListener("blur", leave);
  // positions change: look the controls up again on the next move
  window.addEventListener("scroll", () => (looked = 0), { capture: true, passive: true });
  window.addEventListener("resize", () => (looked = 0));
  window.addEventListener("pointerdown", () => (looked = 0));
}
