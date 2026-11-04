"use client";

import { useEffect } from "react";

export default function ReviewRedirect({ href }: { href: string }) {
  useEffect(() => {
    // replace() rather than assign(): with assign this page stays in history,
    // so pressing Back from Google lands here and is immediately bounced
    // forward again, trapping the visitor in a loop.
    window.location.replace(href);
  }, [href]);

  // Nobody should see this for more than a blink. It exists for the moment
  // before the redirect fires, and as a real fallback if JavaScript is blocked.
  return (
    <main className="sip-bg sip-grain sip-text flex min-h-screen items-center justify-center px-6">
      <div className="relative z-10 w-full max-w-md text-center">
        <div className="mb-6 flex items-center justify-center gap-3">
          <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#FFC86A]/70" />
          <span className="text-[11px] font-medium uppercase tracking-[0.38em] text-[#FFC86A]">
            Sip &amp; Slay LLC
          </span>
          <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#FFC86A]/70" />
        </div>

        <svg
          viewBox="0 0 124 24"
          role="img"
          aria-label="Rated 5.0 out of 5 stars"
          className="mx-auto h-5 w-auto drop-shadow-[0_0_8px_rgba(255,200,106,0.3)]"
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

        <h1 className="sip-script mt-5 text-xl font-bold leading-snug tracking-wide text-[#FFC86A] md:text-2xl">
          Taking you to our Google reviews
        </h1>

        <p className="mt-4 text-sm font-light leading-relaxed tracking-wide text-white/60">
          If nothing happens in a moment, tap below.
        </p>

        <a
          href={href}
          className="mt-7 inline-flex items-center gap-2 rounded-xl border border-white/5 bg-gradient-to-r from-[#FFC86A] to-[#FF4FB8] px-6 py-3 text-sm font-semibold tracking-wide text-black shadow-[0_18px_40px_rgba(255,79,184,0.22)] transition hover:brightness-110"
        >
          Leave a Review
          <span aria-hidden="true">&rarr;</span>
        </a>
      </div>
    </main>
  );
}
