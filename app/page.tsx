"use client";

import Image from "next/image";
import ReviewsCarousel from "./ReviewsCarousel";
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";

const Accent = ({ children }: { children: ReactNode }) => (
  <span className="bg-gradient-to-r from-[#FFC86A] via-[#FF4FB8] to-[#FFC86A] bg-clip-text text-transparent">
    {children}
  </span>
);

const StarRating = () => (
  <div className="flex items-center justify-center gap-2">
    <span className="text-base font-semibold leading-none text-white/85 md:text-lg">5.0</span>

    {/* Solid gold rather than the brand gradient, so it reads as a familiar
        review rating the way Google renders it. One SVG, five paths. */}
    <svg
      viewBox="0 0 124 24"
      role="img"
      aria-label="Rated 5.0 out of 5 stars"
      className="h-[18px] w-auto drop-shadow-[0_0_8px_rgba(255,200,106,0.3)] md:h-5"
    >
      {[0, 25, 50, 75, 100].map((x) => (
        <path
          key={x}
          transform={`translate(${x} 0)`}
          fill="#FFC86A"
          d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
        />
      ))}
    </svg>
  </div>
);

// A native date input always holds YYYY-MM-DD regardless of how the browser
// displays it, so convert to MM/DD/YYYY on the way out to keep the emails and
// the subject line in the format Nikki reads.
// Seasonal: shown only while <html> has .theme-christmas (see globals.css).
// Berry red rather than cartoon red, with cream fur and a faint gold edge,
// so it sits with the black-and-gold logo instead of fighting it.
const SantaHat = () => (
  <svg
    className="sip-santa-hat"
    viewBox="0 0 200 180"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <linearGradient id="santaRed" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#D42A4C" />
        <stop offset="0.55" stopColor="#A8123A" />
        <stop offset="1" stopColor="#6A0A24" />
      </linearGradient>
      <linearGradient id="santaFur" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFF8EC" />
        <stop offset="1" stopColor="#E9D8BC" />
      </linearGradient>
      <radialGradient id="santaPom" cx="0.38" cy="0.35" r="0.7">
        <stop offset="0" stopColor="#FFFDF8" />
        <stop offset="1" stopColor="#E4D1B2" />
      </radialGradient>
    </defs>
    {/* Cone, with the tip flopping over to the right */}
    <path
      d="M26 152 C36 96 78 44 132 28 C158 20 182 34 184 66 L174 70 C170 54 158 48 148 54 C160 82 168 116 174 152 Z"
      fill="url(#santaRed)"
    />
    {/* Soft highlight down the left of the cone */}
    <path
      d="M44 146 C54 100 86 58 128 40 C104 62 76 100 62 146 Z"
      fill="#FFFFFF"
      opacity="0.12"
    />
    {/* Fur brim */}
    <rect x="12" y="136" width="176" height="36" rx="18" fill="url(#santaFur)" />
    <rect
      x="12"
      y="136"
      width="176"
      height="36"
      rx="18"
      fill="none"
      stroke="#FFC86A"
      strokeOpacity="0.45"
      strokeWidth="1.5"
    />
    {/* Pom-pom */}
    <circle cx="180" cy="76" r="16" fill="url(#santaPom)" />
    <circle
      cx="180"
      cy="76"
      r="16"
      fill="none"
      stroke="#FFC86A"
      strokeOpacity="0.4"
      strokeWidth="1.2"
    />
  </svg>
);

function toUsDate(value: string) {
  const [y, m, d] = value.split("-");
  return y && m && d ? `${m}/${d}/${y}` : value;
}

function Input({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <div className="mb-2 text-xs text-white/70">
        {label} {required ? <span className="text-[#FFC86A]">*</span> : null}
      </div>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none [color-scheme:dark] placeholder:text-white/35 focus:border-white/25"
      />
    </label>
  );
}

function CheckboxGroup({
  label,
  values,
  onChange,
  options,
  required,
}: {
  label: string;
  values: string[];
  onChange: (v: string[]) => void;
  options: string[];
  required?: boolean;
}) {
  function toggleOption(option: string) {
    if (values.includes(option)) {
      onChange(values.filter((v) => v !== option));
    } else {
      onChange([...values, option]);
    }
  }

  return (
    <fieldset className="block">
      <legend className="mb-2 text-xs text-white/70">
        {label} {required ? <span className="text-[#FFC86A]">*</span> : null}
      </legend>

      <div className="grid gap-3">
        {options.map((option) => {
          const checked = values.includes(option);

          return (
            <label
              key={option}
              className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white transition hover:border-white/20"
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggleOption(option)}
                className="h-4 w-4 accent-[#FF4FB8]"
              />
              <span>{option}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
  placeholder,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <div className="mb-2 text-xs text-white/70">
        {label} {required ? <span className="text-[#FFC86A]">*</span> : null}
      </div>

      {/* appearance-none plus a drawn chevron: the native arrow renders dark on
          dark in some browsers and all but disappears against this field. */}
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          className="w-full appearance-none rounded-xl border border-white/10 bg-black/40 px-4 py-3 pr-10 text-sm text-white outline-none focus:border-white/25"
        >
          <option value="" disabled className="bg-[#0b0b0e] text-white/50">
            {placeholder}
          </option>
          {options.map((option) => (
            <option key={option} value={option} className="bg-[#0b0b0e] text-white">
              {option}
            </option>
          ))}
        </select>

        <svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>
    </label>
  );
}

function YesNoGroup({
  label,
  name,
  value,
  onChange,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <fieldset className="block">
      <legend className="mb-2 text-xs text-white/70">{label}</legend>

      <div className="grid gap-3 sm:grid-cols-2">
        {["Yes", "No"].map((option) => (
          <label
            key={option}
            className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white transition hover:border-white/20"
          >
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              className="h-4 w-4 accent-[#FF4FB8]"
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const menuPackages = [
  {
    src: "/Menus/Bar Cart Experience.png",
    alt: "Bar Cart Experience — cocktail and mocktail menus, licensed and insured bartender, professional bar setup and tools",
    title: "Bar Cart Experience",
  },
  {
    src: "/Menus/Professional Event Servers.png",
    alt: "Professional Event Servers — serving and passing food, buffet setup, cake service, table clearing, and event cleanup",
    title: "Professional Event Servers",
  },
  {
    src: "/Menus/In-Home Mixology Classes.png",
    alt: "In-Home Mixology Classes — hands-on cocktail making, all bar tools, mixology games, and professional mixologist guidance",
    title: "In-Home Mixology Classes",
  },
  {
    src: "/Menus/Ice Cream Sundae Cart.png",
    alt: "Ice Cream Sundae Cart — flavors, dry and fruit toppings, drizzles, and full-service setup",
    title: "Ice Cream Sundae Cart",
  },
  {
    src: "/Menus/Waffle Pop Cart.png",
    alt: "Waffle Pop Cart — freshly made waffle pops, dry and fruit toppings, drizzles, and full-service setup",
    title: "Waffle Pop Cart",
  },
];

export default function Page() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [date, setDate] = useState("");
  const [city, setCity] = useState("");
  const [guestCount, setGuestCount] = useState("");
  const [eventType, setEventType] = useState("");
  const [hours, setHours] = useState("");
  const [vibeTheme, setVibeTheme] = useState("");
  const [eventExperiences, setEventExperiences] = useState<string[]>([]);
  const [tipJar, setTipJar] = useState("");
  const [foundUs, setFoundUs] = useState("");
  const [foundUsOther, setFoundUsOther] = useState("");
  const [eventTypeOther, setEventTypeOther] = useState("");

  const [mobileOpen, setMobileOpen] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    v.muted = true;
    v.defaultMuted = true;

    const resume = () => {
      // Browsers suspend video in a background tab and do not always restart it
      // when you come back, which left the clip frozen on its last frame. Only
      // nudge it when it is genuinely stopped, so we never fight the user.
      if (v.paused || v.ended) {
        const attempt = v.play();
        if (attempt && typeof attempt.catch === "function") {
          attempt.catch(() => {});
        }
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") resume();
    };

    // Belt and braces: `ended` should never fire while the loop attribute is
    // set, but if the browser drops the loop after a suspend it would stick on
    // the final frame forever without this.
    resume();
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pageshow", resume);
    window.addEventListener("focus", resume);
    v.addEventListener("ended", resume);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pageshow", resume);
      window.removeEventListener("focus", resume);
      v.removeEventListener("ended", resume);
    };
  }, []);

  const [website, setWebsite] = useState("");
  const [formStart] = useState(Date.now());

  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  const canSubmit = useMemo(() => {
    return Boolean(
      email.trim() &&
        phone.trim() &&
        date.trim() &&
        city.trim() &&
        guestCount.trim() &&
        eventType.trim() &&
        hours.trim() &&
        eventExperiences.length > 0 &&
        (eventType !== "Other" || eventTypeOther.trim()) &&
        foundUs.trim() &&
        // "Other" on its own tells us nothing, so the free-text becomes
        // required as soon as it is chosen.
        (foundUs !== "Other" || foundUsOther.trim())
    );
  }, [
    email,
    phone,
    date,
    city,
    guestCount,
    eventType,
    hours,
    eventExperiences,
    eventTypeOther,
    foundUs,
    foundUsOther,
  ]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setError("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          date: toUsDate(date),
          city,
          guestCount,
          eventType,
          hours,
          vibeTheme,
          eventExperiences,
          tipJar,
          foundUs,
          foundUsOther,
          eventTypeOther,
          website,
          formStart,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || "Could not send. Try again.");
      }

      // No field resets needed — the form is replaced by the success panel.
      setStatus("sent");
      setError("");
    } catch (err: unknown) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Could not send. Try again.");
    }
  }

  return (
    <main className="sip-bg sip-grain sip-text min-h-screen">
      <div className="sip-sparkles" />

      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -top-56 left-1/2 h-[680px] w-[680px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,200,106,0.085),transparent_56%)] blur-3xl" />
        <div className="absolute -top-20 right-[-220px] h-[720px] w-[720px] rounded-full bg-[radial-gradient(circle_at_center,rgba(255,79,184,0.07),transparent_58%)] blur-3xl" />
        <div className="absolute bottom-[-420px] left-[-260px] h-[860px] w-[860px] rounded-full bg-[radial-gradient(circle_at_center,rgba(255,200,106,0.05),transparent_60%)] blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.018),transparent_50%)]" />
        <div className="absolute inset-0 opacity-[0.05] [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:56px_56px]" />
      </div>

      {/* Flush to the top-left corner on mobile; padded from md up, where the
          nav and quote button need breathing room from the viewport edges. */}
      <header className="relative z-30 mx-auto flex max-w-6xl items-center justify-between md:px-6 md:py-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/5 p-2 text-white/80 backdrop-blur transition hover:text-white md:hidden"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              {mobileOpen ? (
                <>
                  <line x1="6" y1="6" x2="18" y2="18" />
                  <line x1="6" y1="18" x2="18" y2="6" />
                </>
              ) : (
                <>
                  <line x1="3" y1="7" x2="21" y2="7" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="17" x2="21" y2="17" />
                </>
              )}
            </svg>
          </button>
          <div className="leading-tight">
            <div className="sip-glow text-sm text-white/70">Sip &amp; Slay LLC</div>
            <div className="text-xs text-white/45">Luxury Event Services</div>
            <div className="mt-1.5 flex items-center gap-1.5 md:hidden">
              <a
                href="#meet"
                aria-label="Meet your bartender"
                className="sip-meet-pill inline-flex items-center gap-1 rounded-full border border-[#FFC86A]/45 bg-white/[0.06] px-2 py-[3px] backdrop-blur transition active:scale-95"
              >
                <span className="bg-gradient-to-r from-[#FFC86A] to-[#FF4FB8] bg-clip-text text-[10px] font-semibold text-transparent">
                  Meet Me
                </span>
                <span className="sip-meet-arrow text-[9px] font-bold text-[#FF4FB8]">↓</span>
              </a>

              <a
                href="#reviews"
                aria-label="Read client reviews"
                className="sip-meet-pill inline-flex items-center gap-1 rounded-full border border-[#FFC86A]/45 bg-white/[0.06] px-2 py-[3px] backdrop-blur transition active:scale-95"
              >
                <span className="bg-gradient-to-r from-[#FFC86A] to-[#FF4FB8] bg-clip-text text-[10px] font-semibold text-transparent">
                  Reviews
                </span>
                <span className="sip-meet-arrow text-[9px] font-bold text-[#FF4FB8]">↓</span>
              </a>

              <a
                href="#contact"
                aria-label="Call, text or email us"
                className="sip-meet-pill inline-flex items-center gap-1 rounded-full border border-[#FFC86A]/45 bg-white/[0.06] px-2 py-[3px] backdrop-blur transition active:scale-95"
              >
                <span className="bg-gradient-to-r from-[#FFC86A] to-[#FF4FB8] bg-clip-text text-[10px] font-semibold text-transparent">
                  Contact
                </span>
                <span className="sip-meet-arrow text-[9px] font-bold text-[#FF4FB8]">↓</span>
              </a>
            </div>
          </div>
        </div>

        <nav className="hidden items-center gap-6 text-sm text-white/70 md:flex">
          {/* One rule, so the header reads the same at every width: the three
              destinations that get a pill on mobile get the gradient here, and
              they sit together. Everything else stays a plain link. */}
          <a
            className="bg-gradient-to-r from-[#FFC86A] to-[#FF4FB8] bg-clip-text font-semibold text-transparent transition hover:brightness-110"
            href="#meet"
          >
            Meet Me
          </a>
          <a
            className="bg-gradient-to-r from-[#FFC86A] to-[#FF4FB8] bg-clip-text font-semibold text-transparent transition hover:brightness-110"
            href="#reviews"
          >
            Reviews
          </a>
          <a
            className="bg-gradient-to-r from-[#FFC86A] to-[#FF4FB8] bg-clip-text font-semibold text-transparent transition hover:brightness-110"
            href="#contact"
          >
            Contact
          </a>
          <a className="hover:text-white" href="#menus">
            Packages
          </a>
          <a className="hover:text-white" href="/gallery">
            Gallery
          </a>
          <a className="hover:text-white" href="#faq">
            FAQ
          </a>
        </nav>

        <a
          href="#contact"
          className="hidden rounded-xl border border-white/5 bg-gradient-to-r from-[#FFC86A] to-[#FF4FB8] px-4 py-2 text-sm font-semibold text-black shadow-lg shadow-[#FF4FB8]/10 hover:brightness-110 md:inline-block"
        >
          Request a Quote
        </a>

        {mobileOpen ? (
          <div className="absolute left-0 right-0 top-full z-30 mx-4 mt-2 overflow-hidden rounded-2xl border border-white/10 bg-black/80 shadow-[0_18px_70px_rgba(0,0,0,0.55)] backdrop-blur-xl md:hidden">
            <nav className="flex flex-col text-sm">
              <a
                href="#menus"
                onClick={() => setMobileOpen(false)}
                className="border-b border-white/5 px-5 py-3.5 text-white/80 transition hover:bg-white/5 hover:text-white"
              >
                Packages
              </a>
              <a
                href="/gallery"
                onClick={() => setMobileOpen(false)}
                className="border-b border-white/5 px-5 py-3.5 text-white/80 transition hover:bg-white/5 hover:text-white"
              >
                Gallery
              </a>
              {/* Meet Me, Reviews and Contact are deliberately absent: they are
                  the three pills sitting right beside this button, which stay
                  visible while the menu is open. Repeating them here listed the
                  same destination twice on one screen. */}
              <a
                href="#faq"
                onClick={() => setMobileOpen(false)}
                className="border-b border-white/5 px-5 py-3.5 text-white/80 transition hover:bg-white/5 hover:text-white"
              >
                FAQ
              </a>
              <a
                href="#contact"
                onClick={() => setMobileOpen(false)}
                className="m-3 rounded-xl bg-gradient-to-r from-[#FFC86A] to-[#FF4FB8] px-4 py-3 text-center font-semibold text-black shadow-lg shadow-[#FF4FB8]/10"
              >
                Request a Quote
              </a>
            </nav>
          </div>
        ) : null}
      </header>

      <section className="relative mx-auto max-w-6xl px-6 pb-16 pt-16 text-center">
        <div className="mx-auto max-w-3xl">
          <div className="mt-10 flex justify-center">
            {/* The float lives on this wrapper so the hat bounces with the orb. */}
            <div className="sip-logo-float relative">
              <div className="sip-logo-circle">
                <Image
                  src="/logo-v2.png"
                  alt="Sip & Slay logo"
                  width={1254}
                  height={1254}
                  priority
                  className="sip-logo-image"
                />
              </div>
              <SantaHat />
            </div>
          </div>

          <h1 className="mt-10 text-4xl font-semibold leading-tight tracking-tight md:text-6xl">
            Sip something <Accent>unforgettable</Accent>.
            <br />
            Slay the whole <Accent>experience</Accent>.
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base font-light leading-relaxed tracking-wide text-white/75 md:text-lg">
            From <Accent>signature cocktails</Accent> and elevated dessert carts to
            mixology classes and <Accent>professional event servers</Accent> — Sip &amp;
            Slay brings stylish presentation and unforgettable moments to every event.
          </p>

          <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <a
              href="#contact"
              className="rounded-xl border border-white/5 bg-gradient-to-r from-[#FFC86A] to-[#D6A24A] px-6 py-3 text-sm font-semibold text-black shadow-[0_18px_40px_rgba(255,200,106,0.14)] hover:brightness-110"
            >
              Get availability + pricing
            </a>
            <a
              href="/gallery"
              className="group inline-flex items-center gap-2 rounded-xl border border-[#FFC86A]/60 bg-black/40 px-6 py-3 text-sm font-semibold tracking-wide text-[#FFC86A] backdrop-blur shadow-[0_10px_30px_rgba(255,200,106,0.14)] transition hover:border-[#FFC86A] hover:bg-[#FFC86A]/10 hover:shadow-[0_14px_40px_rgba(255,200,106,0.25)]"
            >
              View Gallery
              <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </a>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] font-medium uppercase tracking-[0.32em] text-white/80 sm:gap-x-5">
            <span>Birthdays</span>
            <span className="h-1 w-1 rounded-full bg-gradient-to-r from-[#FFC86A] to-[#FF4FB8]" />
            <span>Weddings</span>
            <span className="h-1 w-1 rounded-full bg-gradient-to-r from-[#FFC86A] to-[#FF4FB8]" />
            <span>Corporate</span>
            <span className="h-1 w-1 rounded-full bg-gradient-to-r from-[#FFC86A] to-[#FF4FB8]" />
            <span>Private Events</span>
          </div>
        </div>
      </section>

      <section id="menus" className="relative mx-auto max-w-6xl px-6 py-10 md:py-14">
        <div className="mb-12 text-center md:mb-14">
          <div className="mb-5 flex items-center justify-center gap-3">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#FFC86A]/70" />
            <span className="text-[11px] font-medium uppercase tracking-[0.38em] text-[#FFC86A]">
              Signature Experiences
            </span>
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#FFC86A]/70" />
          </div>

          <h2 className="sip-heading text-4xl font-semibold tracking-tight md:text-6xl">
            Packages
          </h2>

          <div className="mx-auto mt-4 h-[2px] w-20 rounded-full bg-gradient-to-r from-[#FFC86A] via-[#FF4FB8] to-[#FFC86A]" />

          <p className="mx-auto mt-5 max-w-2xl text-base font-light tracking-wide text-white/70 md:text-lg">
            Curated cart experiences — signature menus, styled details, and the finishing touches that elevate every event.
          </p>
        </div>

        <div className="grid gap-5 sm:gap-6 sm:grid-cols-2">
          {menuPackages.map((item, idx) => {
            // With an odd number of cards the last one would sit alone in the
            // left column. Span both columns but keep it one column wide, so it
            // centers under the pair above instead. The 0.75rem is half of the
            // sm:gap-6 gutter, which keeps its width identical to its siblings.
            const isLoneLast =
              menuPackages.length % 2 === 1 && idx === menuPackages.length - 1;

            return (
            <figure
              key={item.src}
              className={`group relative overflow-hidden rounded-[28px] border border-white/10 bg-white/5 shadow-[0_18px_70px_rgba(0,0,0,0.45)] backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-[0_28px_100px_rgba(255,79,184,0.16)]${
                isLoneLast ? " sm:col-span-2 sm:mx-auto sm:w-[calc(50%_-_0.75rem)]" : ""
              }`}
            >
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,200,106,0.14),transparent_38%),radial-gradient(circle_at_bottom_right,rgba(255,79,184,0.14),transparent_36%)] opacity-90" />

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.src}
                alt={item.alt}
                width={1024}
                height={1536}
                loading="lazy"
                className="relative z-10 block h-auto w-full object-contain transition duration-500 group-hover:scale-[1.015]"
              />

              <figcaption className="sr-only">{item.title}</figcaption>

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-black/0 to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
            </figure>
            );
          })}
        </div>

        <div className="mt-12 flex justify-center">
          <a
            href="/gallery"
            className="group inline-flex items-center gap-2 rounded-xl border border-white/5 bg-gradient-to-r from-[#FFC86A] to-[#FF4FB8] px-6 py-3 text-sm font-semibold tracking-wide text-black shadow-[0_18px_40px_rgba(255,79,184,0.22)] transition hover:brightness-110"
          >
            See the full gallery
            <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          </a>
        </div>
      </section>

      <section id="meet" className="relative mx-auto max-w-6xl px-6 py-10 md:py-14">
        <div className="mb-12 text-center md:mb-14">
          <div className="mb-5 flex items-center justify-center gap-3">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#FFC86A]/70" />
            <span className="text-[11px] font-medium uppercase tracking-[0.38em] text-[#FFC86A]">
              Meet Your Bartender
            </span>
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#FFC86A]/70" />
          </div>

          <h2 className="sip-heading text-4xl font-semibold tracking-tight md:text-6xl">
            The Face Behind the Slay
          </h2>

          <div className="mx-auto mt-4 h-[2px] w-20 rounded-full bg-gradient-to-r from-[#FFC86A] via-[#FF4FB8] to-[#FFC86A]" />
        </div>

        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
          <div className="group relative mx-auto w-full max-w-sm overflow-hidden rounded-[28px] border border-white/10 bg-white/5 shadow-[0_18px_70px_rgba(0,0,0,0.45)] backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-[0_28px_100px_rgba(255,79,184,0.16)]">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,200,106,0.14),transparent_36%),radial-gradient(circle_at_bottom_right,rgba(255,79,184,0.14),transparent_34%)] opacity-90" />

            <video
              ref={videoRef}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              className="relative z-10 block max-h-[70vh] w-full bg-black object-contain"
            >
              <source src="/intro-bartender.mp4" type="video/mp4" />
            </video>
          </div>

          <div className="text-center md:text-left">
            <p className="text-lg font-light leading-relaxed tracking-wide text-white/80 md:text-xl">
              Heyy, I&apos;m the heart &amp; soul behind <Accent>Sip &amp; Slay</Accent>. The one
              shaking, pouring &amp; cooking up your event, your way!
            </p>
            <p className="mt-5 text-base font-light leading-relaxed tracking-wide text-white/65">
              When you book with us, it&apos;s quality and professionalism customized to your
              heart&apos;s content. Book today, and let&apos;s slay your event!
            </p>

            <div className="mt-8 flex justify-center md:justify-start">
              <a
                href="#contact"
                className="group inline-flex items-center gap-2 rounded-xl border border-white/5 bg-gradient-to-r from-[#FFC86A] to-[#FF4FB8] px-6 py-3 text-sm font-semibold tracking-wide text-black shadow-[0_18px_40px_rgba(255,79,184,0.22)] transition hover:brightness-110"
              >
                Let&apos;s make it unforgettable
                <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="reviews" className="relative mx-auto max-w-6xl px-6 py-10 md:py-14">
        <div className="mb-12 text-center md:mb-14">
          <div className="mb-5 flex items-center justify-center gap-3">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#FFC86A]/70" />
            <span className="text-[11px] font-medium uppercase tracking-[0.38em] text-[#FFC86A]">
              Kind Words
            </span>
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#FFC86A]/70" />
          </div>

          <div className="mt-5">
            <StarRating />
          </div>

          {/* Doubles as the section heading, so there is still one h2 here
              without stacking a big gradient title on top of the line. */}
          <h2 className="sip-script mx-auto mt-3 text-lg font-bold leading-snug tracking-wide text-[#FFC86A] md:text-2xl">
            <span className="block">See what our clients have to say</span>
            <span className="block">about Sip &amp; Slay</span>
          </h2>
        </div>

        <ReviewsCarousel />
      </section>

      <section id="faq" className="relative mx-auto max-w-6xl px-6 py-10 md:py-14">
        <div className="mb-6">
          <h2 className="sip-heading text-2xl font-semibold tracking-tight md:text-3xl">FAQ</h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-white/[0.14] bg-gradient-to-b from-white/[0.11] to-white/[0.05] p-6 text-sm text-white/75 shadow-[0_10px_36px_rgba(0,0,0,0.35)] backdrop-blur">
            <div className="font-semibold text-white">Do you provide alcohol?</div>
            <div className="mt-2">
              No, we&apos;re a dry hire service. Which means we bring the bartending expertise, presentation and
              vibes — you provide the alcohol. This allows for more customization and flexibility. We can provide
              guidance on quantities and types of alcohol based on your custom menu and guest count.
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.14] bg-gradient-to-b from-white/[0.11] to-white/[0.05] p-6 text-sm text-white/75 shadow-[0_10px_36px_rgba(0,0,0,0.35)] backdrop-blur">
            <div className="font-semibold text-white">What areas do you serve?</div>
            <div className="mt-2">
              Northwest suburbs + Chicagoland. If you&apos;re unsure, send the city and we&apos;ll confirm.
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.14] bg-gradient-to-b from-white/[0.11] to-white/[0.05] p-6 text-sm text-white/75 shadow-[0_10px_36px_rgba(0,0,0,0.35)] backdrop-blur">
            <div className="font-semibold text-white">
              Do you provide the food for the waffle cart &amp; ice cream bar experiences?
            </div>
            <div className="mt-2">
              Yes. We provide all the necessary foods &amp; toppings based on guest count and price the package
              accordingly.
            </div>
          </div>
        </div>
      </section>

      <section id="contact" className="relative mx-auto max-w-6xl px-6 pb-16 pt-10">
        <div className="overflow-hidden rounded-3xl border border-white/[0.14] bg-gradient-to-b from-white/[0.095] to-white/[0.042] p-8 shadow-[0_18px_60px_rgba(0,0,0,0.4)] backdrop-blur">
          <div className="grid gap-8 md:grid-cols-2 md:items-start">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
                Ready to <Accent>book</Accent>?
              </h2>
              <p className="mt-2 text-sm text-white/70">
                Submit the form and we&apos;ll respond with availability + options.
              </p>

              {/* Both are real tel:/mailto: links, not plain text. On a phone
                  the number dials and the address opens mail with one tap,
                  which is the whole point of putting them here. */}
              <div className="mt-6 rounded-2xl border border-white/[0.12] bg-black/25 p-5">
                <div className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#FFC86A]">
                  Prefer to call or text?
                </div>

                <div className="mt-3 text-sm text-white/55">Nikki &middot; Owner</div>

                <div className="mt-4">
                  <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-white/40">
                    Cell
                  </div>
                  <a
                    href="tel:+16306665882"
                    className="mt-0.5 inline-block text-base font-semibold tracking-tight text-[#EEA884] transition hover:brightness-110 md:text-lg"
                  >
                    630-666-5882
                  </a>
                </div>

                <div className="mt-4">
                  <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-white/40">
                    Email
                  </div>
                  <a
                    href="mailto:sipandslayllc@gmail.com"
                    className="mt-0.5 block break-all text-sm font-medium text-[#EEA884] transition hover:brightness-110"
                  >
                    sipandslayllc@gmail.com
                  </a>
                </div>

                <div className="mt-4 border-t border-white/10 pt-3 text-xs text-white/45">
                  Serving Chicagoland &amp; surrounding suburbs
                </div>
              </div>
            </div>

            {status === "sent" ? (
              <div
                role="status"
                className="rounded-2xl border border-[#FFC86A]/30 bg-black/30 p-8 text-center shadow-[0_18px_70px_rgba(255,79,184,0.12)]"
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#FFC86A] to-[#FF4FB8] shadow-[0_10px_30px_rgba(255,79,184,0.3)]">
                  <svg
                    width="26"
                    height="26"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="black"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>

                <p className="sip-heading mt-5 text-xl font-semibold tracking-tight md:text-2xl">
                  Sent! We&apos;ll reach out soon.
                </p>

                <div className="mx-auto mt-4 h-[2px] w-16 rounded-full bg-gradient-to-r from-[#FFC86A] via-[#FF4FB8] to-[#FFC86A]" />
              </div>
            ) : (
            <form onSubmit={onSubmit} className="rounded-2xl border border-white/[0.12] bg-black/25 p-6">
              <div className="text-sm font-semibold">Quick Quote Form</div>
              <p className="mt-2 text-sm text-white/65">
                Required fields are marked with <span className="text-[#FFC86A]">*</span>.
              </p>

              <input
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="hidden"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <Input label="Name" value={name} onChange={setName} placeholder="Your name (optional)" />
                <Input label="Email" value={email} onChange={setEmail} type="email" required placeholder="you@email.com" />
                <Input label="Phone" value={phone} onChange={setPhone} required placeholder="(555) 555-5555" />
                <Input label="Date" value={date} onChange={setDate} type="date" required />
                <Input label="City" value={city} onChange={setCity} required placeholder="Chicago, Arlington Heights, etc." />

                {/* Ranges rather than an exact number: guests are often still
                    firming up, and the brackets follow the pricing tiers, where
                    65 is the point a second bartender is needed. */}
                <Select
                  label="Guest count"
                  value={guestCount}
                  onChange={setGuestCount}
                  required
                  placeholder="Select a range"
                  options={[
                    "Under 25",
                    "25-50",
                    "51-65",
                    "66-100",
                    "101-150",
                    "150+",
                    "Not sure yet",
                  ]}
                />

                <Select
                  label="Event type"
                  value={eventType}
                  onChange={setEventType}
                  required
                  placeholder="Select an event type"
                  options={[
                    "Birthday",
                    "Wedding",
                    "Bridal shower",
                    "Baby shower",
                    "Bachelorette party",
                    "Graduation",
                    "Corporate event",
                    "Holiday party",
                    "Private party",
                    "Other",
                  ]}
                />

                <Select
                  label="Hours"
                  value={hours}
                  onChange={setHours}
                  required
                  placeholder="Select hours needed"
                  options={[
                    "Under 2 hours",
                    "2 hours",
                    "3 hours",
                    "4 hours",
                    "5 hours",
                    "6 hours",
                    "7+ hours",
                    "Not sure yet",
                  ]}
                />
              </div>

              {eventType === "Other" ? (
                <div className="mt-4">
                  <Input
                    label="What kind of event?"
                    value={eventTypeOther}
                    onChange={setEventTypeOther}
                    required
                    placeholder="Tell us about the occasion"
                  />
                </div>
              ) : null}

              <div className="mt-4">
                <Input
                  label="Vibe / theme"
                  value={vibeTheme}
                  onChange={setVibeTheme}
                  placeholder="Elegant, black & gold, Barbie, etc. (optional)"
                />
              </div>

              <div className="mt-4">
                <CheckboxGroup
                  label="Experience(s) of interest"
                  values={eventExperiences}
                  onChange={setEventExperiences}
                  required
                  options={[
                    "Ice Cream Sundae Experience",
                    "Waffle Pop Experience",
                    "Mobile Bartending Experience (Alcohol)",
                    "Mobile Bartending Experience (Mocktails)",
                    "In-Home Mixology Classes",
                    "Professional Event Servers",
                  ]}
                />
              </div>

              <div className="mt-4">
                <YesNoGroup
                  label="Tip jar allowed?"
                  name="tipJar"
                  value={tipJar}
                  onChange={setTipJar}
                />
              </div>

              <div className="mt-4">
                <Select
                  label="How did you find us?"
                  value={foundUs}
                  onChange={setFoundUs}
                  required
                  placeholder="Select an option"
                  options={[
                    "Instagram",
                    "Facebook",
                    "TikTok",
                    "Google search",
                    "Google Maps",
                    "Referred by a friend",
                    "Past client",
                    "Flyer or event",
                    "Other",
                  ]}
                />
              </div>

              {foundUs === "Other" ? (
                <div className="mt-4">
                  <Input
                    label="Where did you find us?"
                    value={foundUsOther}
                    onChange={setFoundUsOther}
                    required
                    placeholder="Tell us where you heard about us"
                  />
                </div>
              ) : null}

              <div className="mt-5 flex items-center gap-3">
                <button
                  type="submit"
                  disabled={!canSubmit || status === "sending"}
                  className="rounded-xl bg-gradient-to-r from-[#FFC86A] to-[#FF4FB8] px-5 py-3 text-sm font-semibold text-black shadow-lg shadow-[#FF4FB8]/10 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {status === "sending" ? "Sending..." : "Submit Request"}
                </button>

                {status === "error" ? <span className="text-sm text-red-300">❌ {error}</span> : null}
              </div>

              <p className="mt-3 text-xs text-white/45">
                By submitting, you agree we can contact you back via email or phone.
              </p>
            </form>
            )}
          </div>
        </div>

        <footer className="relative mx-auto mt-10 max-w-6xl px-2 text-center text-xs text-white/45">
          <div>
            © {new Date().getFullYear()} Sip &amp; Slay LLC • Luxury Event Services • Chicagoland
          </div>

          {/* A footer is where people instinctively look for a phone number,
              so it is repeated here rather than living only in the form. */}
          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5">
            <a
              href="tel:+16306665882"
              className="font-medium text-white/70 transition hover:text-[#FFC86A]"
            >
              630-666-5882
            </a>
            <span className="h-1 w-1 rounded-full bg-gradient-to-r from-[#FFC86A] to-[#FF4FB8]" />
            <a
              href="mailto:sipandslayllc@gmail.com"
              className="font-medium text-white/70 transition hover:text-[#FFC86A]"
            >
              sipandslayllc@gmail.com
            </a>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-white/35">
            <span>Mobile Bartending</span>
            <span className="h-1 w-1 rounded-full bg-gradient-to-r from-[#FFC86A] to-[#FF4FB8]" />
            <span>Mixology Classes</span>
            <span className="h-1 w-1 rounded-full bg-gradient-to-r from-[#FFC86A] to-[#FF4FB8]" />
            <span>Dessert Carts</span>
            <span className="h-1 w-1 rounded-full bg-gradient-to-r from-[#FFC86A] to-[#FF4FB8]" />
            <span>Event Servers</span>
          </div>
        </footer>
      </section>
    </main>
  );
}
