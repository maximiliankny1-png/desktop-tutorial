import { t } from "./i18n.ts";

type Listener = (msg: string) => void;
const listeners = new Set<Listener>();

export function toast(msg: string) {
  listeners.forEach((l) => l(msg));
}

export function subscribeToast(l: Listener) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

/** Clipboard: navigator.clipboard where allowed, else a hidden textarea + execCommand (older Safari, WebViews). */
/** `done` is the whole message to show, e.g. t("PGN copied to clipboard") */
export async function copyText(text: string, done?: string) {
  try {
    if (!navigator.clipboard?.writeText) throw new Error("no clipboard API");
    await navigator.clipboard.writeText(text);
    toast(done ?? t("Copied to clipboard"));
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length); // iOS needs an explicit range
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
    toast(ok ? (done ?? t("Copied to clipboard")) : t("Couldn't copy: your browser blocked the clipboard"));
  }
}

/** Reads text from the clipboard, or null when the browser doesn't allow it (then ask the user to paste). */
export async function readClipboard(): Promise<string | null> {
  try {
    if (!navigator.clipboard?.readText) return null;
    return await navigator.clipboard.readText();
  } catch {
    return null;
  }
}

/** Saves a text file through a Blob link (works in browsers, iOS Safari 13+, and the desktop app). */
export function downloadText(filename: string, text: string, type = "application/x-chess-pgn") {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
