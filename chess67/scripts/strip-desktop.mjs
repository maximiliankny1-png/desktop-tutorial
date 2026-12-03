// Tauri build only: the desktop app analyses with the native Stockfish 19 sidecar, so the 99 MB full-NNUE WASM
// (dist/engine/sf19/, for the website and Android) is left out of the installer. If the native engine ever fails
// to start, the app falls back to the lite WASM net, which stays in. `npm run build` (website) restores it.
import { rmSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "dist", "engine", "sf19");
if (existsSync(dir)) rmSync(dir, { recursive: true, force: true });
console.log("strip-desktop: removed dist/engine/sf19 (the desktop app uses the native engine)");
