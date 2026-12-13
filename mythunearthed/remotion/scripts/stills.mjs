// COMP=X node scripts/stills.mjs <out-prefix> <f,f,f> [scale]  -> <out-prefix><f>.jpg  (rebuilt 13.12.2026)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [prefix = "out/still_", frames = "0", scale = "0.5"] = process.argv.slice(2);
const id = process.env.COMP; if (!id) { console.error("set COMP"); process.exit(1); }
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const chromiumOptions = { gl: "swangle" };
// the proxy blocks Remotion's own Chrome download: use a local headless shell (override with BROWSER=...)
const browserExecutable = process.env.BROWSER ?? "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const composition = await selectComposition({ serveUrl, id, chromiumOptions, browserExecutable });
for (const f of frames.split(",").map(Number)) {
  const output = `${prefix}${f}.jpg`;
  await renderStill({ serveUrl, composition, frame: f, output, imageFormat: "jpeg", jpegQuality: 85, scale: Number(scale), chromiumOptions, browserExecutable, timeoutInMilliseconds: 120000 });
  console.log("wrote", output);
}
