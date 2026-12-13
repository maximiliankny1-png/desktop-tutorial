// v1.9.1 Part F: the Android app isn't on the Play Store, so it checks for updates itself. On start it reads the
// website's /downloads.json (written at every deploy from the newest GitHub release); if that version is newer than
// this app, a banner says "Update available" and opens the APK download in the browser. Same signing key, so the new
// APK installs over the old one and keeps the data.
import { useEffect, useState } from "react";
import { APP_VERSION, isAndroidApp, WEBSITE } from "./platform.ts";
import type { DownloadsJson } from "./downloads.ts";

import { updateFrom } from "./updateRules.ts";
export { compareVersions, updateFrom } from "./updateRules.ts";

const SNOOZE = "c67-update-snooze";

/** the update banner's data (Android app only; at most once per start, snoozed per version when dismissed) */
export function useAndroidUpdate(): { version: string; url: string; dismiss: () => void } | null {
  const [u, setU] = useState<{ version: string; url: string } | null>(null);
  useEffect(() => {
    if (!isAndroidApp) return;
    let alive = true;
    void fetch(`${WEBSITE}/downloads.json`, { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<DownloadsJson>) : null))
      .then((dl) => {
        const next = updateFrom(dl, APP_VERSION);
        if (alive && next && localStorage.getItem(SNOOZE) !== next.version) setU(next);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  if (!u) return null;
  return {
    ...u,
    dismiss: () => {
      localStorage.setItem(SNOOZE, u.version);
      setU(null);
    },
  };
}
