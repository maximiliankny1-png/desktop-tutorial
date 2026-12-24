import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";

const pkg = JSON.parse(readFileSync(resolve(__dirname, "package.json"), "utf8")) as { version: string };

// Files the website never needs offline (Cloudflare config, the service worker itself, licence notes).
// music/, the full engine (engine/sf19/, ~95 MB) and the 40 UI languages (locales/) are left out: fetched only when
// needed, then cached (sw-template.js); only the chosen language is ever downloaded
const SKIP = /^(_headers|_redirects|sw\.js)$|\.map$|(^|\/)LICENSE\.md$|(^|\/)\.|^music\/|^engine\/sf19\/|^locales\/|^flags\/|^fonts\/figtree|^(privacy|terms|legal)\//;

function walk(dir: string, root = dir, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, root, out);
    else out.push(relative(root, p).split("\\").join("/"));
  }
  return out;
}

/**
 * Writes dist/sw.js: precaches every file of the build (app shell, Stockfish, Maia nets, sounds, pieces,
 * courses, puzzles, openings) so the website works offline after the first visit. Each file carries a
 * content hash, so an update only downloads what changed. Harmless in the Tauri/Android builds (never registered there).
 */
function serviceWorker(): Plugin {
  let outDir = "dist";
  return {
    name: "chess67-service-worker",
    apply: "build",
    configResolved(c) {
      outDir = resolve(c.root, c.build.outDir);
    },
    closeBundle() {
      const files = walk(outDir)
        .filter((f) => !SKIP.test(f))
        .sort();
      const manifest: Record<string, string> = {};
      for (const f of files) {
        manifest[f === "index.html" ? "/" : "/" + f] = createHash("sha256").update(readFileSync(join(outDir, f))).digest("hex").slice(0, 16);
      }
      const build = createHash("sha256").update(JSON.stringify(manifest)).digest("hex").slice(0, 12);
      const sw = readFileSync(resolve(__dirname, "src/sw-template.js"), "utf8")
        .replace("__BUILD__", JSON.stringify(`${pkg.version}-${build}`))
        .replace("__FILES__", JSON.stringify(manifest));
      writeFileSync(join(outDir, "sw.js"), sw);
      const mb = files.reduce((s, f) => s + statSync(join(outDir, f)).size, 0) / 1048576;
      console.log(`sw.js: ${files.length} files precached (${mb.toFixed(1)} MB), build ${pkg.version}-${build}`);
    },
  };
}

export default defineConfig({
  plugins: [react(), serviceWorker()],
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  clearScreen: false,
  server: { port: 1420, strictPort: true },
  preview: { port: 4173, strictPort: true },
  worker: { format: "es" },
  build: { target: "es2022", chunkSizeWarningLimit: 2000, sourcemap: false },
});
