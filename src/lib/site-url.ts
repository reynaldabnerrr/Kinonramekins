export const PRODUCTION_SITE_URL = "https://kinonramekins.com";
const DEFAULT_STUDIO_URL = "https://kinonramekins.sanity.studio";

function isWorkersDevOrigin(origin: string): boolean {
  try {
    return new URL(origin).hostname.toLowerCase().endsWith(".workers.dev");
  } catch {
    return false;
  }
}

function normalizeOrigin(raw: string | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  try {
    const withProtocol = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    return new URL(withProtocol).origin;
  } catch {
    return null;
  }
}

/**
 * Returns the canonical public website origin from environment configuration,
 * defaulting to the production domain outside development and ignoring any
 * workers.dev preview hostname so production SEO URLs stay canonical.
 */
export function getSiteUrl(): string {
  const configured =
    normalizeOrigin(process.env.NEXT_PUBLIC_SITE_URL) ??
    normalizeOrigin(process.env.SITE_URL);
  if (configured && !isWorkersDevOrigin(configured)) return configured;

  if (process.env.NODE_ENV === "development") {
    return "http://localhost:3000";
  }
  return PRODUCTION_SITE_URL;
}

export function getStudioUrl(): string {
  return (
    normalizeOrigin(process.env.NEXT_PUBLIC_SANITY_STUDIO_URL) ??
    DEFAULT_STUDIO_URL
  );
}

/**
 * Search indexing is enabled in production builds unless explicitly disabled
 * via SITE_INDEXABLE=false, while local development remains noindex by default.
 */
export function isIndexingEnabled(): boolean {
  const flag = (
    process.env.SITE_INDEXABLE ??
    process.env.NEXT_PUBLIC_SITE_INDEXABLE ??
    ""
  )
    .trim()
    .toLowerCase();
  if (flag === "false") return false;
  if (flag === "true") return true;
  return process.env.NODE_ENV === "production";
}

export function absoluteUrl(pathname = "/"): string {
  const base = getSiteUrl();
  try {
    return new URL(pathname, base).toString();
  } catch {
    return base;
  }
}
