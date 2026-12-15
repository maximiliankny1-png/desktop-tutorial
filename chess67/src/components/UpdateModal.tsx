// v1.10.2: "Update available" for every app (lib/update.ts). Checks on start and on coming back to the front (at most
// once an hour), waits while a game is on, "Later" lasts until the next start; no "Later" below min_version.
import { useEffect, useRef, useState } from "react";
import { Modal } from "./common.tsx";
import { gameInProgress } from "../lib/gameFlag.ts";
import { AppUpdate, appKind, checkForUpdate, DOWNLOAD_PAGE, openExternal, reloadWeb, updateAndroid, updateDesktop, type UpdateOffer } from "../lib/update.ts";
import { isAndroidApp, isTauri } from "../lib/platform.ts";
import { t } from "../lib/i18n.ts";

const HOUR = 3600_000;
type Step = { s: "offer" } | { s: "permission" } | { s: "busy"; p: number } | { s: "failed" };

export function UpdateModal() {
  const [offer, setOffer] = useState<UpdateOffer | null>(null);
  const [later, setLater] = useState(false);
  const [inGame, setInGame] = useState(true);
  const [step, setStep] = useState<Step>({ s: "offer" });
  const waiting = useRef(false); // Android: sent to the "allow installs" setting

  useEffect(() => {
    let last = 0;
    const run = () => {
      if (Date.now() - last < HOUR) return;
      last = Date.now();
      checkForUpdate()
        .then((o) => o && setOffer(o))
        .catch(() => (last = 0)); // offline: try again the next time the app comes back
    };
    run();
    const back = () => document.visibilityState === "visible" && run();
    document.addEventListener("visibilitychange", back);
    return () => document.removeEventListener("visibilitychange", back);
  }, []);

  // never during a game; a running online game is only known a few seconds after the start
  useEffect(() => {
    if (!offer) return;
    const look = () => setInGame(gameInProgress());
    const first = window.setTimeout(look, 3000);
    const id = window.setInterval(look, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [offer]);

  const install = async () => {
    setStep({ s: "busy", p: 0 });
    const progress = (p: number) => setStep({ s: "busy", p });
    try {
      if (isAndroidApp) {
        await updateAndroid(progress);
        setStep({ s: "offer" }); // the installer is on top; if it's cancelled, Update is still there
      } else await updateDesktop(progress);
    } catch (e) {
      console.error("update failed", e);
      setStep({ s: "failed" });
    }
  };

  const start = async () => {
    try {
      if (isAndroidApp && !(await AppUpdate.canInstall()).allowed) return setStep({ s: "permission" });
      if (!isAndroidApp && isTauri && (await appKind()) === "deb") return openExternal(DOWNLOAD_PAGE);
      if (!isAndroidApp && !isTauri) {
        setStep({ s: "busy", p: 1 });
        return await reloadWeb();
      }
      await install();
    } catch (e) {
      console.error("update failed", e);
      setStep({ s: "failed" });
    }
  };

  // Android: back from the setting with installs allowed: carry on
  useEffect(() => {
    const back = () => {
      if (document.visibilityState !== "visible" || !waiting.current) return;
      void AppUpdate.canInstall().then(({ allowed }) => {
        if (!allowed || !waiting.current) return;
        waiting.current = false;
        void install();
      });
    };
    document.addEventListener("visibilitychange", back);
    return () => document.removeEventListener("visibilitychange", back);
  }, []);

  if (!offer || inGame || (later && !offer.forced)) return null;
  const busy = step.s === "busy";
  const close = busy || offer.forced ? undefined : () => setLater(true);
  return (
    <Modal onClose={close} width={360}>
      <div className="col update-modal" data-testid="update-modal" role="dialog" aria-modal="true" style={{ gap: 12 }}>
        <h2>{t("Update available")}</h2>
        <b>{t("Chess 67 {version}", { version: offer.version })}</b>
        {offer.notes.length > 0 && (
          <ul className="update-notes" dir="ltr">
            {offer.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        )}
        {step.s === "permission" && <span>{t("Android asks you to allow installs from Chess 67 once. Turn it on, then come back.")}</span>}
        {step.s === "failed" && (
          <span role="alert">
            <b>{t("Update failed")}</b>{" "}
            <button className="link" onClick={() => openExternal(DOWNLOAD_PAGE)}>
              {t("Download from the website")}
            </button>
          </span>
        )}
        {step.s === "busy" ? (
          <>
            <span className="muted">{t("Updating…")}</span>
            <progress className="update-progress" max={1} value={step.p || undefined} />
          </>
        ) : (
          <div className="row">
            {!offer.forced && (
              <button className="btn grow" onClick={() => setLater(true)}>
                {t("Later")}
              </button>
            )}
            {step.s === "permission" ? (
              <button
                className="btn grow y"
                onClick={() => {
                  waiting.current = true;
                  void AppUpdate.openInstallSettings();
                }}
              >
                {t("Continue")}
              </button>
            ) : (
              <button className="btn grow y" data-testid="update-go" onClick={() => void start()}>
                {isAndroidApp || isTauri ? t("Update") : t("Reload")}
              </button>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
