// v1.8.4: pure parts of Sev's level (unit-tested in scripts/test-v184-unit.ts)

/** share of Sev's moves that are just any legal move: 0 from 600 up, 0.55 at 250, 0.9 at 100 (v1.8.4; was 250..600) */
export function randomShare(elo: number): number {
  if (elo < 250) return 0.55 + (Math.min(150, 250 - elo) / 150) * 0.35;
  return elo < 600 ? Math.min(0.55, (600 - elo) / 640) : 0;
}
