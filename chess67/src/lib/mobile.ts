import { useSyncExternalStore } from "react";

/** v1.8.2: the phone layout also for portrait windows and screens (a rotated monitor, an upright tablet) */
export const PHONE_QUERY = "(max-width: 760px), (orientation: portrait)";
const query = PHONE_QUERY;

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

/** v1.11: windows too narrow for the full sidebar get a rail of pieces, and the section's pages move above the page */
const RAIL = "(max-width: 1179px)";
export function useIsRail(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(RAIL);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(RAIL).matches,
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
