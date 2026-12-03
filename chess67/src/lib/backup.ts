import { t } from "./i18n.ts";
// Settings > Data: move progress between the website, phones, PCs and the apps.
// Everything the app stores lives in localStorage under "c67:" keys, so a backup is just those keys.

import { APP_VERSION } from "./platform.ts";

const PREFIX = "c67:";

export interface Backup {
  app: "chess67";
  version: string;
  exported: string;
  data: Record<string, string>;
}

export function makeBackup(): Backup {
  const data: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith(PREFIX)) data[k.slice(PREFIX.length)] = localStorage.getItem(k) ?? "";
  }
  return { app: "chess67", version: APP_VERSION, exported: new Date().toISOString(), data };
}

export function backupJson(): string {
  return JSON.stringify(makeBackup());
}

export function backupFilename(): string {
  return `chess67-backup-${new Date().toISOString().slice(0, 10)}.json`;
}

/** Parses and checks a backup; throws a readable message when it isn't one. */
export function parseBackup(text: string): Backup {
  let b: Partial<Backup>;
  try {
    b = JSON.parse(text.trim());
  } catch {
    throw new Error(t("That isn't a Chess 67 backup file."));
  }
  if (!b || b.app !== "chess67" || !b.data || typeof b.data !== "object") throw new Error(t("That isn't a Chess 67 backup file."));
  for (const [k, v] of Object.entries(b.data)) {
    if (typeof v !== "string") throw new Error(t("The backup is damaged ({key}).", { key: k }));
    try {
      JSON.parse(v);
    } catch {
      throw new Error(t("The backup is damaged ({key}).", { key: k }));
    }
  }
  return b as Backup;
}

/** Replaces all Chess 67 data on this device with the backup. Reload afterwards. */
export function restoreBackup(b: Backup) {
  Object.keys(localStorage)
    .filter((k) => k.startsWith(PREFIX))
    .forEach((k) => localStorage.removeItem(k));
  for (const [k, v] of Object.entries(b.data)) localStorage.setItem(PREFIX + k, v);
}

/** short summary for the confirm dialog */
export function describeBackup(b: Backup): string {
  const get = (k: string) => {
    try {
      return JSON.parse(b.data[k] ?? "null");
    } catch {
      return null;
    }
  };
  const games = get("games")?.games?.length ?? 0;
  const puzzles = get("puzzles")?.games ?? 0;
  const when = new Date(b.exported).toLocaleDateString();
  return `${games} saved game${games === 1 ? "" : "s"}, ${puzzles} puzzle${puzzles === 1 ? "" : "s"} played · from ${when} (v${b.version})`;
}
