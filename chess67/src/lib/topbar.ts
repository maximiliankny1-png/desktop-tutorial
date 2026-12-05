import { useSyncExternalStore, type ReactNode } from "react";

/** v1.6: a page can put one chip in the desktop top bar (Game Review: "The Opera Game · move 16 of 17") */
let chip: ReactNode = null;
const subs = new Set<() => void>();
export function setTopChip(c: ReactNode) {
  chip = c;
  subs.forEach((f) => f());
}
export function useTopChip(): ReactNode {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => chip,
  );
}
