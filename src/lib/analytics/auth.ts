import { getSiteUrl, getStudioUrl } from "@/lib/site-url";

export interface VerifiedSanityUser {
  id: string;
  name: string | null;
  email: string | null;
  roles: string[];
}

type AuthResult =
  | { ok: true; user: VerifiedSanityUser }
  | { ok: false; status: 401 | 403 | 429 | 503; message: string; retryAfter?: number };

const DEFAULT_ORIGINS = [
  "https://kinonramekins.sanity.studio",
  "https://kinonramekins.com",
  "https://www.kinonramekins.com",
  "https://kinonramekins.reynaldabnertananda.workers.dev",
  "http://localhost:3333",
  "http://127.0.0.1:3333",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
];

const authCache = new Map<
  string,
  { user: VerifiedSanityUser; expiresAt: number }
>();

const rateBuckets = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 60;

export function getAllowedAnalyticsOrigins(): Set<string> {
  const origins = new Set<string>([
    ...DEFAULT_ORIGINS,
    getSiteUrl(),
    getStudioUrl(),
  ]);
  const extra = process.env.ANALYTICS_ALLOWED_ORIGINS?.split(",") ?? [];
  for (const item of extra) {
    const trimmed = item.trim();
    if (!trimmed) continue;
    try {
      origins.add(new URL(trimmed).origin);
    } catch {
      // Ignore malformed env origin entries.
    }
  }
  return origins;
}

export function buildPrivateCorsHeaders(request: Request): Headers {
  const headers = new Headers({
    "Cache-Control": "private, no-store, no-cache, must-revalidate",
    Pragma: "no-cache",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    Vary: "Origin, Authorization",
  });

  const origin = request.headers.get("origin");
  if (origin && getAllowedAnalyticsOrigins().has(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Methods", "GET, DELETE, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "Authorization, Content-Type");
    headers.set("Access-Control-Max-Age", "600");
  }

  return headers;
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function checkRateLimit(bucketKey: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  if (rateBuckets.size > 500) {
    for (const [key, entry] of rateBuckets.entries()) {
      if (entry.resetAt <= now) rateBuckets.delete(key);
    }
  }
  const existing = rateBuckets.get(bucketKey);
  if (!existing || existing.resetAt <= now) {
    rateBuckets.set(bucketKey, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
    return { allowed: true, retryAfterSeconds: 0 };
  }
  if (existing.count >= RATE_LIMIT_MAX_REQUESTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }
  existing.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

function getAllowedRoles(): Set<string> {
  const configured = process.env.SANITY_ANALYTICS_ALLOWED_ROLES?.trim();
  const raw = configured ? configured.split(",") : ["administrator"];
  return new Set(raw.map((r) => r.trim().toLowerCase()).filter(Boolean));
}

export async function authorizeStudioUser(
  request: Request,
  options?: { bypassAuthCache?: boolean },
): Promise<AuthResult> {
  const projectId = process.env.SANITY_STUDIO_PROJECT_ID?.trim();
  if (!projectId) {
    return {
      ok: false,
      status: 503,
      message: "Sanity project ID is not configured on the analytics server.",
    };
  }

  const origin = request.headers.get("origin");
  if (origin && !getAllowedAnalyticsOrigins().has(origin)) {
    return {
      ok: false,
      status: 403,
      message: "Origin is not authorized to access analytics.",
    };
  }

  const authHeader = request.headers.get("authorization") ?? "";
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  const token = match?.[1]?.trim();
  if (!token || token.length < 20 || /\s/.test(token)) {
    return {
      ok: false,
      status: 401,
      message: "Missing or invalid Sanity Studio session token.",
    };
  }

  const tokenHash = await sha256Hex(token);
  const rate = checkRateLimit(`token:${tokenHash}`);
  if (!rate.allowed) {
    return {
      ok: false,
      status: 429,
      message: "Too many analytics requests. Please wait before retrying.",
      retryAfter: rate.retryAfterSeconds,
    };
  }

  let user: VerifiedSanityUser | null = null;
  if (!options?.bypassAuthCache) {
    const cached = authCache.get(tokenHash);
    if (cached && cached.expiresAt > Date.now()) {
      user = cached.user;
    }
  }

  if (!user) {
    let sanityRes: Response;
    try {
      sanityRes = await fetch(
        `https://${encodeURIComponent(projectId)}.api.sanity.io/v2025-02-19/users/me`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
          cache: "no-store",
        },
      );
    } catch {
      return {
        ok: false,
        status: 503,
        message: "Unable to verify Sanity Studio session right now.",
      };
    }

    if (sanityRes.status === 401 || sanityRes.status === 403) {
      authCache.delete(tokenHash);
      return {
        ok: false,
        status: 401,
        message: "Sanity Studio session is invalid or expired.",
      };
    }

    if (!sanityRes.ok) {
      return {
        ok: false,
        status: 503,
        message: "Sanity authentication service returned an unexpected error.",
      };
    }

    const payload = (await sanityRes.json()) as {
      id?: string;
      name?: string;
      email?: string;
      role?: string | null;
      roles?: Array<{ name?: string }>;
    };

    if (!payload?.id) {
      return {
        ok: false,
        status: 401,
        message: "Sanity user identity could not be verified.",
      };
    }

    const roleSet = new Set<string>();
    if (typeof payload.role === "string" && payload.role.trim()) {
      roleSet.add(payload.role.trim().toLowerCase());
    }
    if (Array.isArray(payload.roles)) {
      for (const r of payload.roles) {
        if (typeof r?.name === "string" && r.name.trim()) {
          roleSet.add(r.name.trim().toLowerCase());
        }
      }
    }

    user = {
      id: payload.id,
      name: payload.name ?? null,
      email: payload.email ?? null,
      roles: [...roleSet],
    };

    if (authCache.size > 200) authCache.clear();
    authCache.set(tokenHash, { user, expiresAt: Date.now() + 60_000 });
  }

  const allowedRoles = getAllowedRoles();
  const hasPermission = user.roles.some((role) => allowedRoles.has(role));
  if (!hasPermission) {
    return {
      ok: false,
      status: 403,
      message:
        "Your Sanity account does not have administrator access to Kinonramekins analytics.",
    };
  }

  return { ok: true, user };
}
