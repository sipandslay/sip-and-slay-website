// Gallery sync: run `npm run gallery` after adding or removing files in
// public/gallery/{events,sips,menus}. It does three things:
//
// 1. Records the date each new file was added to its folder, in
//    app/gallery/media.json. The site sorts newest-first by that date. It has
//    to be written down here because Vercel's checkout gives every file the
//    same timestamp, so the folder itself cannot tell it what is new.
// 2. Shrinks oversized photos to web size (phones send 3-5MB images; the site
//    needs about 0.3-0.6MB). The untouched original is moved to
//    gallery-originals/, which is git-ignored and never deployed.
// 3. Converts iPhone videos (.mov / HEVC, which Chrome on Windows and Firefox
//    always play) to H.264 .mp4 with a poster frame. This needs ffmpeg: pass
//    its path as FFMPEG=... . Without it the video still goes on the site as
//    it is (iPhones, Macs and most recent Chrome/Edge play HEVC) and is listed
//    at the end as worth converting.
//
// Nothing here runs on Vercel. The committed media.json is what the site uses.

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

// Windows will not let a file be overwritten while sharp holds it open, so
// every image is read into memory first and sharp's file cache is off.
sharp.cache(false);

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const GALLERY = path.join(ROOT, "public", "gallery");
const ORIGINALS = path.join(ROOT, "gallery-originals");
const MANIFEST = path.join(ROOT, "app", "gallery", "media.json");
const FOLDERS = ["events", "sips", "menus"];
// Photos shrink past 2000px or 1.2MB. Menus are text people zoom in to read,
// so they keep more pixels and quality, and are only touched when oversized in
// pixels (a phone photo of a menu), never the designed exports.
const LIMITS = {
  events: { edge: 2000, bytes: 1.2e6, quality: 82 },
  sips: { edge: 2000, bytes: 1.2e6, quality: 82 },
  menus: { edge: 2400, bytes: Infinity, quality: 88 },
};
const FFMPEG = process.env.FFMPEG;

const IMAGE = /\.(jpe?g|png|webp)$/i;
const VIDEO = /\.(mp4|mov|m4v)$/i;
const POSTER = /-poster\.(jpe?g|png|webp)$/i;

const manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, "utf8")) : {};
const pending = [];
const log = (...a) => console.log(...a);

function backup(folder, file) {
  const dest = path.join(ORIGINALS, folder, file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (!fs.existsSync(dest)) fs.copyFileSync(path.join(GALLERY, folder, file), dest);
}

// Average colour of the two edges that will meet empty frame space (left and
// right for a tall image, top and bottom for a wide one), for filling that
// space so a collage looks like its paper simply continues.
async function edgeColor(folder, file) {
  const { data, info } = await sharp(fs.readFileSync(path.join(GALLERY, folder, file)))
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const sum = [0, 0, 0];
  let n = 0;
  const add = (x, y) => {
    const i = (y * W + x) * 3;
    sum[0] += data[i]; sum[1] += data[i + 1]; sum[2] += data[i + 2]; n++;
  };
  for (let k = 0; k < 6; k++) {
    if (H > W) for (let y = 0; y < H; y++) { add(k, y); add(W - 1 - k, y); }
    else for (let x = 0; x < W; x++) { add(x, k); add(x, H - 1 - k); }
  }
  return "#" + sum.map((v) => Math.round(v / n).toString(16).padStart(2, "0")).join("");
}

async function processImage(folder, file) {
  const full = path.join(GALLERY, folder, file);
  const meta = await sharp(fs.readFileSync(full)).metadata();
  const rotated = (meta.orientation ?? 1) >= 5;
  let width = rotated ? meta.height : meta.width;
  let height = rotated ? meta.width : meta.height;
  const size = fs.statSync(full).size;

  const limit = LIMITS[folder];
  if (size > limit.bytes || Math.max(width, height) > limit.edge) {
    backup(folder, file);
    // Photos go out as JPEG whatever they came in as: a PNG photo is several
    // times the size for no visible gain. A JPEG keeps its own name. A PNG
    // whose .jpg name is already taken stays a PNG, just resized.
    const isJpeg = /\.jpe?g$/i.test(file);
    const asJpg = file.replace(/\.(png|webp)$/i, ".jpg");
    const toJpeg = isJpeg || !fs.existsSync(path.join(GALLERY, folder, asJpg));
    const outName = isJpeg ? file : toJpeg ? asJpg : file;
    const pipeline = sharp(fs.readFileSync(full))
      .rotate()
      .resize({ width: limit.edge, height: limit.edge, fit: "inside", withoutEnlargement: true });
    const buf = await (toJpeg
      ? pipeline.flatten({ background: "#000" }).jpeg({ quality: limit.quality, mozjpeg: true })
      : pipeline.png({ compressionLevel: 9 }))
      .toBuffer({ resolveWithObject: true });
    if (outName !== file) fs.unlinkSync(full);
    fs.writeFileSync(path.join(GALLERY, folder, outName), buf.data);
    log(`  shrank ${folder}/${file} ${(size / 1e6).toFixed(1)}MB -> ${outName} ${(buf.data.length / 1e6).toFixed(2)}MB`);
    return { file: outName, width: buf.info.width, height: buf.info.height };
  }
  return { file, width, height };
}

function isHevc(full) {
  const buf = fs.readFileSync(full);
  return buf.includes("hvc1") || buf.includes("hev1");
}

function processVideo(folder, file) {
  const full = path.join(GALLERY, folder, file);
  const needsConvert = /\.mov$/i.test(file) || isHevc(full);
  const base = file.replace(VIDEO, "");
  if (!needsConvert || !FFMPEG) {
    if (needsConvert) pending.push(`${folder}/${file}`);
    const poster = fs.readdirSync(path.join(GALLERY, folder)).find((f) => f.startsWith(base + "-poster."));
    return { file, poster };
  }
  backup(folder, file);
  const outName = base + ".mp4";
  const tmp = path.join(GALLERY, folder, base + ".tmp.mp4");
  // At most 1280px on the long edge (never enlarged) is plenty for a gallery
  // tile; faststart lets it begin playing before the whole file has downloaded.
  execFileSync(FFMPEG, ["-y", "-loglevel", "error", "-i", full,
    "-vf", "scale='if(gt(iw,ih),min(1280,iw),-2)':'if(gt(iw,ih),-2,min(1280,ih))',format=yuv420p",
    "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-profile:v", "high",
    "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", tmp]);
  fs.unlinkSync(full);
  fs.renameSync(tmp, path.join(GALLERY, folder, outName));
  const poster = base + "-poster.jpg";
  execFileSync(FFMPEG, ["-y", "-loglevel", "error", "-ss", "0.5", "-i", path.join(GALLERY, folder, outName),
    "-frames:v", "1", "-q:v", "3", path.join(GALLERY, folder, poster)]);
  log(`  converted ${folder}/${file} -> ${outName} (+ ${poster})`);
  return { file: outName, poster };
}

async function videoSize(folder, entry) {
  // A poster this script made is a true frame, so its size is the video's.
  // Older hand-made posters are cropped stills, so a size already recorded
  // always wins.
  if (entry.width && entry.height) return {};
  if (!entry.poster) return {};
  const m = await sharp(fs.readFileSync(path.join(GALLERY, folder, entry.poster))).metadata();
  return { width: m.width, height: m.height };
}

for (const folder of FOLDERS) {
  const dir = path.join(GALLERY, folder);
  const before = manifest[folder] ?? {};
  const after = {};
  log(`${folder}:`);

  for (const file of fs.readdirSync(dir)) {
    if (POSTER.test(file) || /\.tmp\./.test(file)) continue;
    const isImage = IMAGE.test(file), isVideo = VIDEO.test(file);
    if (!isImage && !isVideo) continue;

    // Existing entries keep their date, alt text and featured flag. A new file
    // is dated by when it landed in the folder: its creation time if it was
    // copied in, but a file MOVED in (cut and paste) keeps its old creation
    // time, so the later of that and its last-changed time (which a move does
    // update) is used.
    const prev = before[file];
    const st = fs.statSync(path.join(dir, file));
    const added = prev?.added ?? new Date(Math.max(st.birthtimeMs, st.ctimeMs)).toISOString();
    if (!prev) log(`  new ${file} (added ${added.slice(0, 16)})`);

    if (isImage) {
      const r = await processImage(folder, file);
      const entry = { ...prev, ...before[r.file], added, width: r.width, height: r.height };
      if (entry.fit === "contain" && !entry.bg) entry.bg = await edgeColor(folder, r.file);
      after[r.file] = entry;
    } else {
      const r = processVideo(folder, file);
      const entry = { ...prev, ...before[r.file], added, poster: r.poster };
      after[r.file] = { ...entry, ...(await videoSize(folder, entry)) };
    }
  }

  for (const gone of Object.keys(before).filter((f) => !(f in after))) log(`  removed ${gone}`);
  // Stored newest first so the file reads in the same order as the site.
  manifest[folder] = Object.fromEntries(
    Object.entries(after).sort(([a, x], [b, y]) => y.added.localeCompare(x.added) || a.localeCompare(b)),
  );
}

fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
log(`\nwrote ${path.relative(ROOT, MANIFEST)}`);
if (pending.length) {
  log(`\nHEVC/.mov videos shown as-is; convert for every browser with FFMPEG=path/to/ffmpeg:`);
  pending.forEach((p) => log(`  ${p}`));
}
