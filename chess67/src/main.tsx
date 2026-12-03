// Entry: load the interface language first, then the app. Every app module is imported only after the locale is
// in, so labels defined at module level (navigation, settings options...) can call t() too (src/lib/i18n.ts).
import { initI18n } from "./lib/i18n.ts";

void initI18n().finally(() => import("./boot.tsx"));
