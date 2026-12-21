// Renders the favicon, app icons and the link-preview image (public/og.png)
// from the HTML sources in this folder. Needs Google Chrome and ImageMagick.
// Run after `npm install`:  npm run brand
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(here, "../../public");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "brand-"));
const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

function shot(page, width, height, out, { transparent = false } = {}) {
  execFileSync(chrome, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
    "--force-device-scale-factor=1", "--virtual-time-budget=2000",
    ...(transparent ? ["--default-background-color=00000000"] : []),
    `--window-size=${width},${height}`, `--screenshot=${out}`,
    `file://${path.join(here, page)}`,
  ], { stdio: "ignore" });
}

const magick = (...args) => execFileSync("magick", args, { stdio: "inherit" });

try {
  const full = path.join(tmp, "icon.png");
  const simple = path.join(tmp, "icon-simple.png");
  shot("icon.html", 1024, 1024, full, { transparent: true });
  shot("icon.html?simple", 1024, 1024, simple, { transparent: true });
  shot("og.html", 1200, 630, path.join(publicDir, "og.png"));

  // Small sizes use the simple seal (no inner border, which would only blur).
  const size = (px, name) => magick(px <= 48 ? simple : full, "-resize", `${px}x${px}`, path.join(publicDir, name));

  magick(simple, "-define", "icon:auto-resize=48,32,16", path.join(publicDir, "favicon.ico"));
  for (const px of [16, 32, 96]) size(px, `favicon-${px}x${px}.png`);
  for (const px of [57, 60, 72, 76, 114, 120, 144, 152, 180]) size(px, `apple-icon-${px}x${px}.png`);
  size(180, "apple-touch-icon.png");
  size(192, "apple-icon.png");
  size(192, "apple-icon-precomposed.png");
  for (const px of [36, 48, 72, 96, 144, 192]) size(px, `android-icon-${px}x${px}.png`);
  for (const px of [70, 144, 150, 310]) size(px, `ms-icon-${px}x${px}.png`);
  size(512, "icon-512.png");

  console.log("Rendered icons and og.png into public/");
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
