import { ClipCard, PhotoCard, SectionLabel } from "../GalleryCards";
import { loadGallery } from "../media";

export const metadata = {
  title: "Sips & Sweets | Sip & Slay LLC Gallery",
  description:
    "Signature cocktails, mocktails, waffle pops and ice cream sundaes in motion — the Sip & Slay product up close.",
};

// Newest upload first within each section. Order and alt text live in
// media.json; run `npm run gallery` after adding files.
const items = loadGallery("sips", "Sip & Slay signature drink served at a Chicagoland event");
const clips = items.filter((item) => item.kind === "video");
const stills = items.filter((item) => item.kind === "photo");

export default function SipsAndSweetsPage() {
  return (
    <>
      <p className="mx-auto mb-10 max-w-2xl text-center text-sm font-light leading-relaxed tracking-wide text-white/65 md:text-base">
        The sips that start the night, and the sweets that finish it.
      </p>

      <SectionLabel>In Motion</SectionLabel>

      <div className="grid gap-5 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {clips.map((item) => (
          <ClipCard key={item.src} item={item} />
        ))}
      </div>

      <div className="mt-14">
        <SectionLabel>The Spread</SectionLabel>

        {/* Two per row, and an odd one out is centred on the last row rather
            than left hanging on the left. A grid cannot centre a leftover
            item, so this wraps instead, with each tile half the row less half
            the gap. */}
        <div className="flex flex-wrap justify-center gap-5 sm:gap-6">
          {stills.map((item) => (
            <PhotoCard key={item.src} item={item} className="w-full sm:w-[calc(50%-0.75rem)]" />
          ))}
        </div>
      </div>
    </>
  );
}
