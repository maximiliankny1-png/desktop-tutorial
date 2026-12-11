// Stockfish 19 for Chess 67 (run by `npm run build`; `--native` also by the Tauri build).
//
// Website + Android: copies the WASM builds from the `stockfish` npm package into public/engine/:
//   - stockfish-19-lite-single.{js,wasm}: small net, for in-game helpers (Play hints, Sev's commentary, practice)
//   - sf19/stockfish-19-single.js + the FULL-NNUE wasm split into 24 MB parts (Cloudflare Pages allows 25 MiB per
//     file); src/engines/stockfish.ts joins them again. Not precached: fetched the first time Analysis or a
//     review starts, then kept by the service worker.
// Desktop (--native): downloads the official Stockfish 19 "universal" binary for this machine from GitHub
// (it picks avx512/avx2/bmi2/sse41 itself at run time) into src-tauri/binaries/stockfish-<target triple>[.exe],
// which Tauri bundles as a sidecar. Nothing here is committed (see .gitignore).
import { createHash } from "node:crypto";
import { execSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, renameSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const VERSION = "19";
const RELEASE = "sf_19";
const PART = 24 * 1024 * 1024;

// ------------------------------------------------------------------ WASM (website, Android)
const bin = join(root, "node_modules", "stockfish", "bin");
if (!existsSync(join(bin, `stockfish-${VERSION}-single.wasm`))) {
  console.error(`fetch-engine: node_modules/stockfish ${VERSION} is missing, run npm install`);
  process.exit(1);
}
const engine = join(root, "public", "engine");
mkdirSync(engine, { recursive: true });
for (const f of readdirSync(engine)) if (/^stockfish-18/.test(f)) rmSync(join(engine, f)); // old lite build
for (const ext of ["js", "wasm"]) copyFileSync(join(bin, `stockfish-${VERSION}-lite-single.${ext}`), join(engine, `stockfish-${VERSION}-lite-single.${ext}`));

const full = join(engine, "sf19");
const wasm = readFileSync(join(bin, `stockfish-${VERSION}-single.wasm`));
const sha = createHash("sha256").update(wasm).digest("hex").slice(0, 16);
const manifestPath = join(full, "manifest.json");
const current = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : null;
if (current?.sha !== sha) {
  rmSync(full, { recursive: true, force: true });
  mkdirSync(full, { recursive: true });
  copyFileSync(join(bin, `stockfish-${VERSION}-single.js`), join(full, `stockfish-${VERSION}-single.js`));
  const parts = [];
  for (let i = 0, n = 0; i < wasm.length; i += PART, n++) {
    const name = `stockfish-${VERSION}-single.${sha}.part${n}`;
    writeFileSync(join(full, name), wasm.subarray(i, i + PART));
    parts.push(name);
  }
  writeFileSync(manifestPath, JSON.stringify({ version: VERSION, sha, size: wasm.length, parts }, null, 1));
  console.log(`fetch-engine: Stockfish ${VERSION} full NNUE wasm, ${(wasm.length / 1048576).toFixed(1)} MB in ${parts.length} parts`);
}

// ------------------------------------------------------------------ native (Tauri sidecar)
if (process.argv.includes("--native")) {
  const triple = execSync("rustc -vV", { encoding: "utf8" }).match(/host: (\S+)/)[1];
  const win = triple.includes("windows");
  const out = join(root, "src-tauri", "binaries", `stockfish-${triple}${win ? ".exe" : ""}`);
  if (existsSync(out) && statSync(out).size > 10_000_000) {
    console.log(`fetch-engine: native Stockfish ${VERSION} already at ${out}`);
  } else {
    const asset = win
      ? triple.startsWith("aarch64")
        ? "stockfish-windows-arm64-universal.zip"
        : "stockfish-windows-x86-64-universal.zip"
      : triple.includes("apple")
        ? "stockfish-macos-universal.tar.gz"
        : triple.startsWith("aarch64")
          ? "stockfish-linux-arm64-universal.tar.gz"
          : "stockfish-linux-x86-64-universal.tar.gz";
    const url = `https://github.com/official-stockfish/Stockfish/releases/download/${RELEASE}/${asset}`;
    const tmp = join(root, "src-tauri", "binaries", ".download");
    rmSync(tmp, { recursive: true, force: true });
    mkdirSync(tmp, { recursive: true });
    console.log(`fetch-engine: downloading ${url}`);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`download failed: ${res.status}`);
    const archive = join(tmp, asset);
    writeFileSync(archive, Buffer.from(await res.arrayBuffer()));
    // bsdtar (Windows 10+, macOS) and GNU tar both read .tar.gz; bsdtar also reads .zip
    // Windows: its own bsdtar (System32) reads .zip; a GNU tar earlier on PATH (Git Bash) would not
    const tar = process.platform === "win32" ? `"${join(process.env.SystemRoot ?? "C:\Windows", "System32", "tar.exe")}"` : "tar";
    execSync(`${tar} -xf "${asset}"`, { cwd: tmp, stdio: "inherit" });
    const find = (d) => {
      for (const f of readdirSync(d)) {
        const p = join(d, f);
        if (statSync(p).isDirectory()) {
          const r = find(p);
          if (r) return r;
        } else if (/^stockfish[^/\\]*?(\.exe)?$/i.test(f) && statSync(p).size > 10_000_000) return p;
      }
      return null;
    };
    const exe = find(tmp);
    if (!exe) throw new Error("no stockfish binary in " + asset);
    mkdirSync(dirname(out), { recursive: true });
    renameSync(exe, out);
    if (!win) execSync(`chmod +x "${out}"`);
    rmSync(tmp, { recursive: true, force: true });
    console.log(`fetch-engine: native Stockfish ${VERSION} -> ${out}`);
  }
  // v1.8.2: a universal macOS build (`--target universal-apple-darwin`) looks for the sidecar under each arch's
  // triple; Stockfish's macOS download is itself a universal binary, so the same file serves both
  if (triple.includes("apple")) {
    for (const t of ["x86_64-apple-darwin", "aarch64-apple-darwin", "universal-apple-darwin"]) {
      const p = join(root, "src-tauri", "binaries", `stockfish-${t}`);
      if (p !== out && !existsSync(p)) copyFileSync(out, p);
    }
  }
}
