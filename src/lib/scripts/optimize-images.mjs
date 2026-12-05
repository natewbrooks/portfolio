import fg from "fast-glob";
import path from "node:path";
import fs from "node:fs/promises";
import sharp from "sharp";

const INPUT_DIR = "static/images";
const OUT_DIR = "static/images/optimized";

const PATTERN = ["**/*.png", "**/*.jpg", "**/*.jpeg", "**/*.webp"];

const MAX_W = 768;
const SM_W = 480;
const LG_W = 1280;
const QUALITY = 80;

await fs.mkdir(OUT_DIR, { recursive: true });

const files = await fg(PATTERN, {
  cwd: INPUT_DIR,
  absolute: true,
  ignore: ["optimized/**", "**/*.pdf"],
});

await Promise.all(
  files.map(async (abs) => {
    const relFromInput = path.relative(INPUT_DIR, abs);
    const baseName = relFromInput.replace(/\.(png|jpe?g|webp)$/i, "");
    const outAbs = path.join(process.cwd(), OUT_DIR, `${baseName}.webp`);

    await fs.mkdir(path.dirname(outAbs), { recursive: true });

    const img = sharp(abs);
    const meta = await img.metadata();
    if (!meta.width) return;

    const shouldResize = meta.width > MAX_W;

    const pipeline = sharp(abs)
      .resize(shouldResize ? { width: MAX_W, withoutEnlargement: true } : undefined)
      .webp({ quality: QUALITY });

    await pipeline.toFile(outAbs);

    // A large size for the project preview modal (it displays up to ~900px wide).
    const lgAbs = path.join(process.cwd(), OUT_DIR, "lg", `${baseName}.webp`);
    await fs.mkdir(path.dirname(lgAbs), { recursive: true });
    await sharp(abs)
      .resize({ width: LG_W, withoutEnlargement: true })
      .webp({ quality: 76 })
      .toFile(lgAbs);

    // A small size for project cards (they display ~250-300px wide).
    const smAbs = path.join(process.cwd(), OUT_DIR, "sm", `${baseName}.webp`);
    await fs.mkdir(path.dirname(smAbs), { recursive: true });
    await sharp(abs)
      .resize({ width: SM_W, withoutEnlargement: true })
      .webp({ quality: 72 })
      .toFile(smAbs);

    console.log(
      `optimized: ${path.relative(process.cwd(), abs)} -> ${path.relative(process.cwd(), outAbs)}${shouldResize ? ` (<=${MAX_W}px)` : ""}`
    );
  })
);
// The header photo renders up to 160px wide (mobile); keep 2x resolution without downloading the full portrait.
await sharp(path.join(INPUT_DIR, "nate.jpg"))
  .resize({ width: 320, withoutEnlargement: true })
  .webp({ quality: QUALITY })
  .toFile(path.join(OUT_DIR, "nate-avatar.webp"));
// The same avatar, inlined into the page (Header imports it with ?inline) so it
// paints with the first HTML instead of waiting on a request.
await fs.copyFile(path.join(OUT_DIR, "nate-avatar.webp"), "src/lib/assets/nate-avatar.webp");
