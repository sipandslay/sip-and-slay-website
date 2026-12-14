import { ClipCard, PhotoCard } from "./GalleryCards";
import { loadGallery } from "./media";

export const metadata = {
  title: "Events | Sip & Slay LLC Gallery",
  description:
    "Real Sip & Slay event setups across Chicagoland — styled bar carts, custom menus and the details that finish a room.",
};

// Everything in public/gallery/events, newest upload first, with the featured
// photo (the bartender portrait) pinned to the top. Order and alt text live in
// media.json; run `npm run gallery` after adding files.
const items = loadGallery("events", "Sip & Slay event setup at a Chicagoland event");

export default function EventPhotosPage() {
  return (
    <>
      <p className="mx-auto mb-10 max-w-2xl text-center text-sm font-light leading-relaxed tracking-wide text-white/65 md:text-base">
        Book with us today and have your event slayed!
      </p>

      {/* The featured photo takes a 2x2 block and videos a 1x2 column, so the
          grid packs densely: later tiles fill any gap those leave rather than
          leaving holes. */}
      <div className="grid grid-flow-dense gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        {items.map((item) =>
          item.kind === "video" ? (
            <ClipCard key={item.src} item={item} fill className="sm:row-span-2" />
          ) : (
            <PhotoCard
              key={item.src}
              item={item}
              className={item.featured ? "sm:col-span-2 sm:row-span-2" : ""}
            />
          ),
        )}
      </div>
    </>
  );
}
