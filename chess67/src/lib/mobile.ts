import { useSyncExternalStore } from "react";

const query = "(max-width: 760px)";

export function isMobile(): boolean {
  return typeof window !== "undefined" && window.matchMedia(query).matches;
}

export function useIsMobile(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    isMobile,
  );
}

/**
 * Phones: bring the whole board back into view (e.g. after tapping Play or Next puzzle at the bottom of the page).
 * Otherwise the page stays scrolled down with the top ranks pushed up under the status bar, where iPhone Safari's
 * translucent bar blurs them.
 */
export function boardIntoView() {
  if (!isMobile()) return;
  requestAnimationFrame(() => document.querySelector(".main")?.scrollTo({ top: 0, behavior: "smooth" }));
}
