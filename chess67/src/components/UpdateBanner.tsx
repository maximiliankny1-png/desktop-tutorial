// v1.9.1: "Update available" on the Android app (lib/update.ts)
import { useAndroidUpdate } from "../lib/update.ts";
import { t } from "../lib/i18n.ts";

export function UpdateBanner() {
  const u = useAndroidUpdate();
  if (!u) return null;
  return (
    <div className="update-banner" role="status" data-testid="update-banner">
      <span className="grow">
        <b>{t("Update available")}</b> · {t("Chess 67 {version}", { version: u.version })}
      </span>
      <button className="btn small y" onClick={() => window.open(u.url, "_system")}>
        {t("Download")}
      </button>
      <button className="btn small ghost" aria-label={t("Later")} onClick={u.dismiss}>
        {t("Later")}
      </button>
    </div>
  );
}
