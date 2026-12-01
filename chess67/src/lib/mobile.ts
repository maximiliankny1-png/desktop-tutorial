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
