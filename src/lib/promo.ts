import type { AppliedBundle } from "@/lib/bundle";
import type { Course } from "@/types";

export const PROMO_ID = "new-year-2027-15";
export const PROMO_LABEL = "Promo Akhir Tahun";
export const PROMO_DISCOUNT_RATE = 0.15;
export const PROMO_DISCOUNT_PERCENT = 15;
export const PROMO_MIN_SUBTOTAL = 400_000;
export const PROMO_MIN_SAVING = Math.round(
  PROMO_MIN_SUBTOTAL * PROMO_DISCOUNT_RATE,
);
/** 1 Januari 2027 23:59:59 WIB (UTC+07:00). */
export const PROMO_EXPIRES_AT = new Date("2027-01-01T23:59:59+07:00").getTime();
export const PROMO_DEADLINE_TEXT = "1 Jan 23:59 WIB";
export const PROMO_DEADLINE_LONG_TEXT = "1 Jan 2027, 23:59 WIB";
export const PROMO_DISMISS_STORAGE_KEY = "kinon-promo-ny2027-dismissed-date";
export const PROMO_BAR_DISMISS_KEY = "kinon-promo-ny2027-bar-dismissed";
export const PROMO_OPEN_EVENT = "kinon:open-promo";
export const PROMO_EXCLUDED_BUNDLE_PAIR = new Set(["31", "32"]);

export interface PromoCountdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

export interface PromoCalculation {
  active: boolean;
  /** Subtotal of cart items eligible for the 15% promo (excludes active Matilda + London bundle). */
  eligibleSubtotal: number;
  /** Subtotal of items excluded because they already receive the Matilda + London bundle discount. */
  excludedSubtotal: number;
  /** Course IDs currently excluded because they belong to the Matilda + London bundle. */
  excludedIds: string[];
  /** True when the Matilda + London bundle discount is currently applied in the cart. */
  hasExcludedBundle: boolean;
  /** True when the promo is active and eligibleSubtotal meets PROMO_MIN_SUBTOTAL. */
  qualified: boolean;
  /** Rupiah remaining to reach PROMO_MIN_SUBTOTAL from eligibleSubtotal. */
  remaining: number;
  /** Computed 15% discount amount in IDR (rounded integer). */
  discount: number;
  /** Progress percentage toward the minimum eligible spend (0–100). */
  progress: number;
  label: string;
}

export function isPromoActive(now = Date.now()): boolean {
  return now <= PROMO_EXPIRES_AT;
}

export function isExcludedBundlePair(firstId: string, secondId: string): boolean {
  return (
    firstId !== secondId &&
    PROMO_EXCLUDED_BUNDLE_PAIR.has(firstId) &&
    PROMO_EXCLUDED_BUNDLE_PAIR.has(secondId)
  );
}

export function openPromoPopup(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(PROMO_OPEN_EVENT));
}

/** Calendar date string (YYYY-MM-DD) in Asia/Jakarta (WIB). */
export function getWibDateKey(now = Date.now()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(now));
  const year = parts.find((p) => p.type === "year")?.value ?? "1970";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

export function getPromoCountdown(now = Date.now()): PromoCountdown {
  const diff = PROMO_EXPIRES_AT - now;
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86_400);
  const hours = Math.floor((totalSeconds % 86_400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, expired: false };
}

function getExcludedBundleItemIds(bundles: AppliedBundle[]): Set<string> {
  const excluded = new Set<string>();
  for (const bundle of bundles) {
    const [first, second] = bundle.courses;
    if (isExcludedBundlePair(first.id, second.id)) {
      excluded.add(first.id);
      excluded.add(second.id);
    }
  }
  return excluded;
}

export function calculatePromo(
  items: Pick<Course, "id" | "price">[],
  bundles: AppliedBundle[],
  now: number | null,
): PromoCalculation {
  const active = now !== null && isPromoActive(now);
  const excludedSet = getExcludedBundleItemIds(bundles);
  const excludedIds = Array.from(excludedSet);
  const hasExcludedBundle = excludedIds.length > 0;

  let eligibleSubtotal = 0;
  let excludedSubtotal = 0;
  for (const item of items) {
    if (excludedSet.has(item.id)) {
      excludedSubtotal += item.price;
    } else {
      eligibleSubtotal += item.price;
    }
  }

  const qualified = active && eligibleSubtotal >= PROMO_MIN_SUBTOTAL;
  const remaining = Math.max(0, PROMO_MIN_SUBTOTAL - eligibleSubtotal);
  const discount = qualified
    ? Math.round(eligibleSubtotal * PROMO_DISCOUNT_RATE)
    : 0;
  const progress = Math.min(
    100,
    Math.round((eligibleSubtotal / PROMO_MIN_SUBTOTAL) * 100),
  );

  return {
    active,
    eligibleSubtotal,
    excludedSubtotal,
    excludedIds,
    hasExcludedBundle,
    qualified,
    remaining,
    discount,
    progress,
    label: `Promo ${PROMO_DISCOUNT_PERCENT}%`,
  };
}

export function shouldShowPromoToday(now = Date.now()): boolean {
  if (!isPromoActive(now)) return false;
  try {
    return (
      window.localStorage.getItem(PROMO_DISMISS_STORAGE_KEY) !==
      getWibDateKey(now)
    );
  } catch {
    return true;
  }
}

export function dismissPromoForToday(now = Date.now()): void {
  try {
    window.localStorage.setItem(PROMO_DISMISS_STORAGE_KEY, getWibDateKey(now));
  } catch {
    // Ignore storage failures in restricted browser modes.
  }
}

export function isPromoBarDismissed(): boolean {
  try {
    return window.sessionStorage.getItem(PROMO_BAR_DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

export function dismissPromoBar(): void {
  try {
    window.sessionStorage.setItem(PROMO_BAR_DISMISS_KEY, "1");
  } catch {
    // Ignore storage failures in restricted browser modes.
  }
}
