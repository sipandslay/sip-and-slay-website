import { MenuCard, type Photo } from "../GalleryCards";
import { loadGallery } from "../media";

export const metadata = {
  title: "Custom Menus | Sip & Slay LLC Gallery",
  description:
    "Themed cocktail and mocktail menus designed for each event — holidays, birthdays, showers and corporate parties across Chicagoland.",
};

// Newest upload first. Per-file dimensions come from media.json (the menus are
// photographed or exported at different sizes, and a wrong width/height
// reserves the wrong space and makes the grid jump as each one loads). Run
// `npm run gallery` after adding files.
const items = loadGallery("menus", "");

const menus: Photo[] = items.map(({ src, width, height }, i) => ({
  src,
  width,
  height,
  alt: `Sip & Slay custom themed cocktail and mocktail menu designed for a Chicagoland event (${
    i + 1
  } of ${items.length})`,
}));

export default function CustomMenusPage() {
  return (
    <>
      <p className="mx-auto mb-10 max-w-2xl text-center text-sm font-light leading-relaxed tracking-wide text-white/65 md:text-base">
        Every event gets its own menu, designed around your theme and colors.
      </p>

      <div className="grid items-start gap-5 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {menus.map((item) => (
          <MenuCard key={item.src} item={item} />
        ))}
      </div>
    </>
  );
}
