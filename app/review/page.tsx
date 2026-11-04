import type { Metadata } from "next";

import ReviewRedirect from "./ReviewRedirect";

const GOOGLE_REVIEW_URL = "https://g.page/r/CVhESWBzVMBWEAI/review";

const title = "Leave Sip & Slay a Review";
const description =
  "Loved your Sip & Slay experience? Share it on Google — it takes less than a minute and helps other Chicagoland hosts find us.";

// Deliberately NOT a 301 or a server redirect. Preview crawlers follow
// redirects and scrape whatever they land on, so a redirect here would hand
// iMessage and Facebook Google's own card — complete with the random Business
// Profile photo this page exists to avoid. Serving real Open Graph tags and
// moving the visitor on with client-side JavaScript keeps the preview ours:
// crawlers read the card and stop, because they do not execute scripts.
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/review" },
  // A redirect page has no business in search results.
  robots: { index: false, follow: false },
  openGraph: {
    type: "website",
    siteName: "Sip & Slay LLC",
    title,
    description,
    url: "/review",
    locale: "en_US",
    images: [
      {
        url: "/og-review.png",
        width: 1200,
        height: 630,
        alt: "Leave Sip & Slay LLC a five star review on Google",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og-review.png"],
  },
};

export default function ReviewPage() {
  return <ReviewRedirect href={GOOGLE_REVIEW_URL} />;
}
