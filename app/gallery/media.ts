import fs from "node:fs";
import path from "node:path";
import manifest from "./media.json";

// Server-only: reads public/gallery at build time, so the pages stay static.
//
// The folder on disk decides WHAT is shown and media.json decides the ORDER.
// A file deleted from the folder disappears even if media.json still lists
// it. A file added without running `npm run gallery` still appears, dated to
// the build, so it lands at the top where a new upload belongs. It just has
// generic alt text and no shrinking until the sync is run.

export type GalleryFolder = "events" | "sips" | "menus";

export type MediaItem = {
  kind: "photo" | "video";
  file: string;
  src: string;
  poster?: string;
  width: number;
  height: number;
  alt: string;
  added: string;
  featured: boolean;
  /** "contain" for designed collages and flyers, which must not be cropped. */
  fit: "cover" | "contain";
  /** For "contain": the image's edge colour, used to fill the rest of the frame. */
  bg?: string;
};

type Entry = {
  added?: string;
  width?: number;
  height?: number;
  alt?: string;
  poster?: string;
  featured?: boolean;
  fit?: "cover" | "contain";
  bg?: string;
};

const IMAGE = /\.(jpe?g|png|webp|avif|gif)$/i;
const VIDEO = /\.(mp4|mov|m4v|webm)$/i;
const POSTER = /-poster\.[a-z]+$/i;

// Ties (files copied in the same instant) fall back to the number in the
// name, highest first, so menu9 comes before menu1 rather than in random order.
const byName = new Intl.Collator("en", { numeric: true });

const url = (folder: GalleryFolder, file: string) =>
  `/gallery/${folder}/${encodeURIComponent(file)}`;

export function loadGallery(folder: GalleryFolder, defaultAlt: string): MediaItem[] {
  const entries = (manifest as unknown as Record<string, Record<string, Entry>>)[folder] ?? {};
  const buildTime = new Date().toISOString();

  return fs
    .readdirSync(path.join(process.cwd(), "public", "gallery", folder))
    .filter((file) => !POSTER.test(file) && (IMAGE.test(file) || VIDEO.test(file)))
    .map((file): MediaItem => {
      const e = entries[file] ?? {};
      const kind = VIDEO.test(file) ? "video" : "photo";
      return {
        kind,
        file,
        src: url(folder, file),
        poster: e.poster ? url(folder, e.poster) : undefined,
        // Unknown sizes default to a phone video (9:16) or a square photo.
        width: e.width ?? (kind === "video" ? 1080 : 1200),
        height: e.height ?? (kind === "video" ? 1920 : 1200),
        alt: e.alt ?? defaultAlt,
        added: e.added ?? buildTime,
        featured: Boolean(e.featured),
        fit: e.fit ?? "cover",
        bg: e.bg,
      };
    })
    .sort(
      (a, b) =>
        Number(b.featured) - Number(a.featured) ||
        b.added.localeCompare(a.added) ||
        byName.compare(b.file, a.file),
    );
}
