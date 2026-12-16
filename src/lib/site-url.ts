export const PRODUCTION_SITE_URL = "https://kinonramekins.com";
const DEFAULT_PREVIEW_URL = "https://kinonramekins.reynaldabnertananda.workers.dev";
const DEFAULT_STUDIO_URL = "https://kinonramekins.sanity.studio";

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
 * falling back to the preview Workers URL or localhost in development.
 */
export function getSiteUrl(): string {
  const configured =
    normalizeOrigin(process.env.NEXT_PUBLIC_SITE_URL) ??
    normalizeOrigin(process.env.SITE_URL);
  if (configured) return configured;

  if (process.env.NODE_ENV === "development") {
    return "http://localhost:3000";
  }
  return DEFAULT_PREVIEW_URL;
}

export function getStudioUrl(): string {
  return (
    normalizeOrigin(process.env.NEXT_PUBLIC_SANITY_STUDIO_URL) ??
    DEFAULT_STUDIO_URL
  );
}

/**
 * Public search engine indexing is disabled by default so preview deployments
 * are never indexed until explicitly enabled at launch via SITE_INDEXABLE=true.
 */
export function isIndexingEnabled(): boolean {
  const flag =
    process.env.SITE_INDEXABLE ?? process.env.NEXT_PUBLIC_SITE_INDEXABLE ?? "";
  return flag.trim().toLowerCase() === "true";
}

export function absoluteUrl(pathname = "/"): string {
  const base = getSiteUrl();
  try {
    return new URL(pathname, base).toString();
  } catch {
    return base;
  }
}
