// Canonical public origin, used for metadata, Open Graph URLs, JSON-LD,
// the sitemap and robots.txt.
//
// Set NEXT_PUBLIC_SITE_URL in Vercel to whatever the project's real public
// domain is. Getting this wrong is quiet but costly: canonical tags, social
// previews and the sitemap would all point at the wrong deployment, so the
// wrong origin gets indexed.
//
// The fallback only exists so local dev and previews still render absolute
// URLs. Production should always set the variable explicitly.
const FALLBACK = "https://kalvium-x-website.vercel.app";

function resolve(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  return FALLBACK;
}

export const SITE_URL = resolve();
