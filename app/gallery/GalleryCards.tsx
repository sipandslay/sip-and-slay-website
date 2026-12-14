import type { MediaItem } from "./media";

const cardShell =
  "group relative overflow-hidden rounded-[28px] border border-white/10 bg-white/5 shadow-[0_18px_70px_rgba(0,0,0,0.45)] backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-[0_28px_100px_rgba(255,79,184,0.16)]";

const cornerGlow =
  "pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_top_left,rgba(255,200,106,0.14),transparent_36%),radial-gradient(circle_at_bottom_right,rgba(255,79,184,0.14),transparent_34%)] opacity-90";

export type Photo = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export function PhotoCard({
  item,
  className = "",
}: {
  item: MediaItem;
  className?: string;
}) {
  const card = (
    <figure className={`${cardShell} h-full ${item.featured ? "rounded-[27px]" : ""}`}>
      <div className={cornerGlow} />

      {/* Uniform square frame. Photographs are cropped to fill it, which gives
          a flush grid with no bars. Designed collages and flyers are shown
          whole instead (fit "contain"), since cropping would cut off their
          text. The featured portrait is anchored near the top so the crop
          never takes the top of the head. */}
      {/* A collage is shown whole, and the frame around it is filled with
          the collage's own edge colour (sampled by `npm run gallery`), so it
          reads as the collage's paper carrying on to the edge rather than as
          bars. Photographs are cropped to fill instead. */}
      <div
        className="aspect-square h-full bg-black"
        style={item.fit === "contain" && item.bg ? { backgroundColor: item.bg } : undefined}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.src}
          alt={item.alt}
          width={item.width}
          height={item.height}
          loading={item.featured ? "eager" : "lazy"}
          className={`h-full w-full ${
            item.fit === "contain" ? "object-contain" : "object-cover"
          } ${item.featured ? "object-[50%_18%]" : ""}`}
        />
      </div>

      {item.featured ? (
        <figcaption className="absolute bottom-4 left-4 z-20 rounded-full border border-[#FFC86A]/45 bg-black/60 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.28em] text-[#FFC86A] backdrop-blur sm:bottom-5 sm:left-5 sm:text-[11px]">
          Your Bartender
        </figcaption>
      ) : null}
    </figure>
  );

  // Featured: a thin gold-to-pink frame and a warmer glow. Enough to lead the
  // eye without shouting over the rest of the gallery.
  if (item.featured) {
    return (
      <div
        className={`${className} rounded-[28px] bg-gradient-to-br from-[#FFC86A] via-[#FF4FB8]/70 to-[#FFC86A] p-[1.5px] shadow-[0_24px_90px_rgba(255,79,184,0.22)]`}
      >
        {card}
      </div>
    );
  }

  return <div className={className}>{card}</div>;
}

/**
 * Menus are text-heavy documents people want to actually read, so each one
 * links to the full-size file. A plain anchor keeps this working with no
 * JavaScript and no lightbox library.
 */
export function MenuCard({ item }: { item: Photo }) {
  return (
    <a
      href={item.src}
      target="_blank"
      rel="noopener noreferrer"
      className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC86A]/70"
      aria-label={item.alt + " — open full size"}
    >
      <figure className={cardShell}>
        <div className={cornerGlow} />

        {/* One 2:3 frame for every card, so rows line up. The designed menus
            are all exactly 2:3 and fill it with no cropping. The photos of
            menus on stands are 3:4, so filling the frame trims a sliver of
            background off each side; the menu itself sits in the middle. (A
            natural-height card made those photos end shorter than their
            neighbours.) */}
        <div className="aspect-[2/3] bg-black">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.src}
            alt={item.alt}
            width={item.width}
            height={item.height}
            loading="lazy"
            className="block h-full w-full object-cover"
          />
        </div>

        {/* Enlarge affordance only, no caption — the menu art speaks for itself. */}
        <span
          aria-hidden="true"
          className="absolute right-4 top-4 z-20 rounded-full border border-white/15 bg-black/55 px-2.5 py-1.5 text-xs text-white/60 opacity-0 backdrop-blur transition duration-300 group-hover:opacity-100"
        >
          &#8599;
        </span>
      </figure>
    </a>
  );
}

/**
 * fill: stretch to whatever height the grid cell gives it (used in the events
 * grid, where a video spans two rows). The aspect ratio stays on regardless:
 * it is ignored once the cell gives a real height, but when two videos end up
 * side by side in rows with no photo to size them, it is the only thing giving
 * those rows any height. Without it they collapsed to nothing and vanished.
 */
export function ClipCard({
  item,
  fill = false,
  className = "",
}: {
  item: MediaItem;
  fill?: boolean;
  className?: string;
}) {
  return (
    <div className={`${cardShell} ${fill ? "h-full" : ""} ${className}`}>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,200,106,0.14),transparent_36%),radial-gradient(circle_at_bottom_right,rgba(255,79,184,0.14),transparent_34%)] opacity-90" />

      {/* Each clip carries its own aspect ratio rather than a shared frame, so
          the card matches the video exactly and never letterboxes. */}
      <div
        className={`relative z-10 bg-black aspect-[var(--ar)] ${fill ? "sm:h-full" : ""}`}
        style={{ "--ar": `${item.width} / ${item.height}` } as React.CSSProperties}
      >
        {/* No type attribute, so the browser sniffs the file: phone videos
            arrive as .mov, which a hard-coded video/mp4 type can wrongly
            refuse. Without a poster, the #t= fragment makes browsers (iOS
            Safari especially) paint the first frame instead of a black box. */}
        <video
          controls
          playsInline
          preload="metadata"
          poster={item.poster}
          src={item.poster ? item.src : `${item.src}#t=0.1`}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
    </div>
  );
}

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-6 flex items-center justify-center gap-3">
      <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#FFC86A]/60" />
      <h2 className="text-[11px] font-medium uppercase tracking-[0.34em] text-white/70">
        {children}
      </h2>
      <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#FFC86A]/60" />
    </div>
  );
}
