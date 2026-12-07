// v1.8.1 window mode (desktop app only, Tauri): Windowed / Windowed fullscreen (borderless, monitor-sized, instant
// Alt+Tab) / Fullscreen (setFullscreen). The choice is saved in Settings (device-only) and applied on start.
// F11 switches between the chosen fullscreen mode and Windowed; Esc leaves fullscreen when no dialog is open.
// Windowed size + position are remembered here (the window-state plugin only keeps size/position/maximized, and
// a borderless window would otherwise be saved at the monitor's size).
import { isTauri } from "./platform.ts";
import { settingsStore } from "./store.ts";

export type WindowMode = "windowed" | "borderless" | "fullscreen";
export const WINDOW_MODES: WindowMode[] = [
  "windowed",
  "borderless",
  "fullscreen",
];

type Phys = { x?: number; y?: number; width?: number; height?: number };
type Mon = {
  position: { x: number; y: number };
  size: { width: number; height: number };
};
type TWin = {
  setFullscreen(v: boolean): Promise<void>;
  isFullscreen(): Promise<boolean>;
  setDecorations(v: boolean): Promise<void>;
  setSize(s: unknown): Promise<void>;
  setPosition(p: unknown): Promise<void>;
  outerPosition(): Promise<{ x: number; y: number }>;
  innerSize(): Promise<{ width: number; height: number }>;
  isMaximized(): Promise<boolean>;
  unmaximize(): Promise<void>;
  setResizable(v: boolean): Promise<void>;
  setShadow?(v: boolean): Promise<void>;
  onResized(cb: () => void): Promise<() => void>;
  onMoved(cb: () => void): Promise<() => void>;
};
type TauriGlobal = {
  window?: {
    getCurrentWindow?: () => TWin;
    currentMonitor?: () => Promise<Mon | null>;
  };
  dpi?: {
    PhysicalSize: new (w: number, h: number) => unknown;
    PhysicalPosition: new (x: number, y: number) => unknown;
  };
  webview?: { getCurrentWebview?: () => { setZoom(v: number): Promise<void> } };
};
const tauri = (): TauriGlobal | null =>
  (window as unknown as { __TAURI__?: TauriGlobal }).__TAURI__ ?? null;
const win = (): TWin | null => tauri()?.window?.getCurrentWindow?.() ?? null;

/** the window mode option exists only in the desktop app */
export const hasWindowMode = () => isTauri && !!win();

const BOUNDS_KEY = "c67-window-bounds";
const LAST_FULL_KEY = "c67-window-lastfull";
/** what the window is in right now (F11 / Esc change this without changing the saved choice) */
let applied: WindowMode = "windowed";
let busy: Promise<void> = Promise.resolve();
const subs = new Set<() => void>();
export const windowModeNow = () => applied;
export const onWindowModeChange = (f: () => void) => {
  subs.add(f);
  return () => subs.delete(f);
};

function readBounds(): Phys | null {
  try {
    const b = JSON.parse(localStorage.getItem(BOUNDS_KEY) || "null");
    return b && b.width > 200 && b.height > 200 ? b : null;
  } catch {
    return null;
  }
}

/** the fullscreen kind F11 goes to: the chosen one, or the last fullscreen kind picked (default borderless) */
export function fullscreenKind(): Exclude<WindowMode, "windowed"> {
  const m = settingsStore.get().windowMode;
  if (m === "borderless" || m === "fullscreen") return m;
  return localStorage.getItem(LAST_FULL_KEY) === "fullscreen"
    ? "fullscreen"
    : "borderless";
}

async function saveBounds() {
  const w = win();
  if (!w || applied !== "windowed") return;
  try {
    if ((await w.isMaximized()) || (await w.isFullscreen())) return;
    const p = await w.outerPosition();
    const s = await w.innerSize();
    if (s.width > 200 && s.height > 200)
      localStorage.setItem(
        BOUNDS_KEY,
        JSON.stringify({ x: p.x, y: p.y, width: s.width, height: s.height }),
      );
  } catch {
    /* window closing */
  }
}

async function doApply(mode: WindowMode) {
  const w = win();
  const T = tauri();
  if (!w || !T?.dpi) return;
  if (applied === "windowed" && mode !== "windowed") await saveBounds();
  if (mode === "fullscreen") {
    await w.setResizable(true);
    await w.setShadow?.(true);
    await w.setDecorations(true);
    await w.setFullscreen(true);
  } else if (mode === "borderless") {
    // no decorations + exactly the monitor the window is on: covers the screen, Alt+Tab stays instant (no mode switch)
    if (await w.isFullscreen()) await w.setFullscreen(false);
    if (await w.isMaximized()) await w.unmaximize();
    const mon = await T.window?.currentMonitor?.();
    await w.setDecorations(false);
    // no invisible resize border and no 1 px shadow edge: the client area is exactly the monitor
    await w.setResizable(false);
    await w.setShadow?.(false);
    if (mon) {
      await w.setPosition(
        new T.dpi.PhysicalPosition(mon.position.x, mon.position.y),
      );
      await w.setSize(new T.dpi.PhysicalSize(mon.size.width, mon.size.height));
    }
  } else {
    if (await w.isFullscreen()) await w.setFullscreen(false);
    await w.setResizable(true);
    await w.setShadow?.(true);
    await w.setDecorations(true);
    const b = readBounds();
    if (applied !== "windowed" && b) {
      await w.setSize(new T.dpi.PhysicalSize(b.width!, b.height!));
      await w.setPosition(new T.dpi.PhysicalPosition(b.x!, b.y!));
    }
  }
  applied = mode;
  subs.forEach((f) => f());
}

/** puts the window into a mode (queued, so quick F11 presses don't interleave) */
export function applyWindowMode(mode: WindowMode): Promise<void> {
  busy = busy
    .then(() => doApply(mode))
    .catch((e) => console.warn("window mode", e));
  return busy;
}

/** Settings: save the choice and apply it */
export function chooseWindowMode(mode: WindowMode) {
  if (mode !== "windowed") localStorage.setItem(LAST_FULL_KEY, mode);
  settingsStore.set({ windowMode: mode });
  return applyWindowMode(mode);
}

/** a modal or the focus layer is open: Esc belongs to it */
const dialogOpen = () =>
  !!document.querySelector(
    ".modal-backdrop, .modal, [role='dialog'], [aria-modal='true']",
  );

/** desktop app start: apply the saved mode and UI scale, track the windowed bounds, F11 / Esc */
export function initWindowMode() {
  if (!hasWindowMode()) return;
  const s = settingsStore.get();
  if (s.uiScale && s.uiScale !== 1) void applyUiScale(s.uiScale);
  const start = s.windowMode ?? "windowed";
  // a window last closed while borderless comes back at the monitor's size: put the remembered bounds back first
  if (start === "windowed") {
    applied = "borderless";
    void applyWindowMode("windowed");
  } else void applyWindowMode(start);
  const w = win()!;
  let t: ReturnType<typeof setTimeout> | undefined;
  const later = () => {
    clearTimeout(t);
    t = setTimeout(() => void saveBounds(), 400);
  };
  void w.onResized(later);
  void w.onMoved(later);
  window.addEventListener("keydown", (e) => {
    if (e.key === "F11") {
      e.preventDefault();
      if (e.repeat) return;
      void applyWindowMode(
        applied === "windowed" ? fullscreenKind() : "windowed",
      );
    } else if (
      e.key === "Escape" &&
      applied !== "windowed" &&
      !e.defaultPrevented
    ) {
      // focus mode handles its own Esc first; dialogs keep theirs
      if (
        dialogOpen() ||
        document.documentElement.classList.contains("focus-mode")
      )
        return;
      void applyWindowMode("windowed");
    }
  });
}

/** desktop app: interface size (the webview's own zoom, so the layout and the board stay crisp) */
export const UI_SCALES = [0.9, 1, 1.1, 1.25, 1.5];
export async function applyUiScale(v: number) {
  try {
    await tauri()?.webview?.getCurrentWebview?.()?.setZoom(v);
  } catch (e) {
    console.warn("ui scale", e);
  }
}
export function chooseUiScale(v: number) {
  settingsStore.set({ uiScale: v });
  void applyUiScale(v);
}
