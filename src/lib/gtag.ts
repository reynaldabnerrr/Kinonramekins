import type { AppliedBundle } from "@/lib/bundle";
import { trackFirstPartyEvent, trackFirstPartyEvents } from "@/lib/analytics/client";
import type { Course } from "@/types";

export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

const PENDING_EVENTS_KEY = "kinon-ga-pending-events";

export type TrackableCourse = Pick<
  Course,
  "id" | "name" | "category" | "kind" | "price"
>;

export interface GA4Item {
  item_id: string;
  item_name: string;
  item_category: string;
  item_variant?: string;
  price: number;
  quantity: number;
  index?: number;
  item_list_id?: string;
  item_list_name?: string;
}

export type WhatsAppPlacement =
  | "cart_checkout"
  | "footer"
  | "registration_page"
  | (string & {});

export type BundlePlacement = "home_bundle_section" | "product_detail";

export type LanguageChoiceSource = "language_prompt" | "header_selector";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: ((command: string, ...args: unknown[]) => void) & {
      __kinonStub?: boolean;
    };
    __kinonGtagConfigured?: boolean;
  }
}

export function ensureGtag(): boolean {
  if (typeof window === "undefined" || !GA_MEASUREMENT_ID) return false;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    // gtag.js expects Arguments objects in dataLayer, matching Google's snippet.
    const stub = function () {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    } as NonNullable<Window["gtag"]>;
    stub.__kinonStub = true;
    window.gtag = stub;
  }
  if (!window.__kinonGtagConfigured) {
    window.__kinonGtagConfigured = true;
    window.gtag("js", new Date());
    window.gtag("config", GA_MEASUREMENT_ID);
  }
  return true;
}

export function event(action: string, params: Record<string, unknown>) {
  if (!ensureGtag()) return;
  window.gtag?.("event", action, params);
}

export function flushPendingEvents() {
  if (!ensureGtag()) return;
  try {
    const raw = window.sessionStorage.getItem(PENDING_EVENTS_KEY);
    if (!raw) return;
    window.sessionStorage.removeItem(PENDING_EVENTS_KEY);
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    for (const entry of parsed) {
      if (
        entry &&
        typeof entry.action === "string" &&
        entry.params &&
        typeof entry.params === "object"
      ) {
        window.gtag?.(
          "event",
          entry.action,
          entry.params as Record<string, unknown>,
        );
      }
    }
  } catch {
    // Ignore storage/parse errors in restricted browser contexts.
  }
}

export function toGAItem(
  course: TrackableCourse,
  extras?: { index?: number; listId?: string; listName?: string },
): GA4Item {
  const item: GA4Item = {
    item_id: course.id,
    item_name: course.name,
    item_category: course.category,
    item_variant: course.kind,
    price: course.price,
    quantity: 1,
  };
  if (typeof extras?.index === "number") item.index = extras.index;
  if (extras?.listId) item.item_list_id = extras.listId;
  if (extras?.listName) item.item_list_name = extras.listName;
  return item;
}

export function trackViewItem(course: TrackableCourse) {
  trackFirstPartyEvent({
    eventName: "view_item",
    productId: course.id,
    categoryId: course.category,
  });
  event("view_item", {
    currency: "IDR",
    value: course.price,
    items: [toGAItem(course)],
  });
}

export function trackViewItemList({
  listId,
  listName,
  courses,
  startIndex = 0,
}: {
  listId: string;
  listName: string;
  courses: TrackableCourse[];
  startIndex?: number;
}) {
  if (!courses.length) return;
  trackFirstPartyEvent({
    eventName: "view_item_list",
    meta: {
      listId,
      listName,
      itemCount: courses.length,
    },
  });
  event("view_item_list", {
    item_list_id: listId,
    item_list_name: listName,
    items: courses.map((course, idx) =>
      toGAItem(course, {
        index: startIndex + idx + 1,
        listId,
        listName,
      }),
    ),
  });
}

export function trackSelectItem({
  course,
  listId,
  listName,
  index,
}: {
  course: TrackableCourse;
  listId?: string;
  listName?: string;
  index?: number;
}) {
  trackFirstPartyEvent({
    eventName: "select_item",
    productId: course.id,
    categoryId: course.category,
    preferBeacon: true,
    meta: {
      ...(listId ? { listId } : {}),
      ...(typeof index === "number" ? { index } : {}),
    },
  });
  const params: Record<string, unknown> = {
    items: [toGAItem(course, { index, listId, listName })],
  };
  if (listId) params.item_list_id = listId;
  if (listName) params.item_list_name = listName;
  event("select_item", params);
}

export function trackAddToCart(courses: TrackableCourse[], value: number) {
  if (!courses.length) return;
  trackFirstPartyEvents(
    courses.map((course) => ({
      eventName: "add_to_cart",
      productId: course.id,
      categoryId: course.category,
      quantity: 1,
    })),
  );
  event("add_to_cart", {
    currency: "IDR",
    value,
    items: courses.map((course) => toGAItem(course)),
  });
}

export function trackRemoveFromCart(course: TrackableCourse) {
  trackFirstPartyEvent({
    eventName: "remove_from_cart",
    productId: course.id,
    categoryId: course.category,
    quantity: 1,
  });
  event("remove_from_cart", {
    currency: "IDR",
    value: course.price,
    items: [toGAItem(course)],
  });
}

export function trackViewCart(courses: TrackableCourse[], value: number) {
  trackFirstPartyEvent({
    eventName: "view_cart",
    quantity: courses.length,
  });
  event("view_cart", {
    currency: "IDR",
    value,
    items: courses.map((course, idx) => toGAItem(course, { index: idx + 1 })),
  });
}

export function trackBeginCheckout(
  courses: TrackableCourse[],
  value: number,
  bundles: AppliedBundle[],
  options?: { beacon?: boolean },
) {
  trackFirstPartyEvent({
    eventName: "begin_checkout",
    productId: courses.length === 1 ? courses[0].id : null,
    categoryId: courses.length === 1 ? courses[0].category : null,
    bundleId: bundles.length ? bundles.map((b) => b.label).join(", ") : null,
    quantity: courses.length,
    placement: "cart_checkout",
    preferBeacon: Boolean(options?.beacon),
    meta: {
      items: courses.slice(0, 10).map((c) => ({
        id: c.id,
        category: c.category,
      })),
    },
  });
  const params: Record<string, unknown> = {
    currency: "IDR",
    value,
    items: courses.map((course, idx) => toGAItem(course, { index: idx + 1 })),
  };
  if (bundles.length > 0) {
    params.coupon = bundles.map((bundle) => bundle.label).join(", ");
  }
  if (options?.beacon) {
    params.transport_type = "beacon";
  }
  event("begin_checkout", params);
}

export function trackWhatsAppClick({
  placement,
  value,
  currency,
  itemCount,
  hasBundle,
  courses,
  beacon,
}: {
  placement: WhatsAppPlacement;
  value?: number;
  currency?: string;
  itemCount?: number;
  hasBundle?: boolean;
  courses?: TrackableCourse[];
  beacon?: boolean;
}) {
  trackFirstPartyEvent({
    eventName: "whatsapp_click",
    productId: courses?.length === 1 ? courses[0].id : null,
    categoryId: courses?.length === 1 ? courses[0].category : null,
    quantity: typeof itemCount === "number" ? itemCount : 1,
    placement,
    preferBeacon: Boolean(beacon),
    meta: courses?.length
      ? {
          hasBundle: Boolean(hasBundle),
          items: courses.slice(0, 10).map((c) => ({
            id: c.id,
            category: c.category,
          })),
        }
      : undefined,
  });
  const params: Record<string, unknown> = {
    placement,
    cta_placement: placement,
  };
  if (typeof window !== "undefined") {
    params.page_path = window.location.pathname;
  }
  if (typeof value === "number") params.value = value;
  if (currency) params.currency = currency;
  if (typeof itemCount === "number") params.item_count = itemCount;
  if (typeof hasBundle === "boolean") params.has_bundle = hasBundle;
  if (courses?.length) {
    params.items = courses.map((course, idx) =>
      toGAItem(course, { index: idx + 1 }),
    );
  }
  if (beacon) params.transport_type = "beacon";
  event("whatsapp_click", params);
}

export function trackBundleClick({
  bundleName,
  courses,
  bundlePrice,
  placement,
  action,
}: {
  bundleName: string;
  courses: TrackableCourse[];
  bundlePrice: number;
  placement: BundlePlacement;
  action: "add_bundle" | "complete_bundle" | "view_cart";
}) {
  trackFirstPartyEvent({
    eventName: "bundle_click",
    bundleId: bundleName,
    productId: courses.length === 1 ? courses[0].id : null,
    placement,
    meta: {
      action,
      courseIds: courses.map((c) => c.id),
    },
  });
  event("bundle_click", {
    bundle_name: bundleName,
    placement,
    bundle_action: action,
    currency: "IDR",
    value: bundlePrice,
    items: courses.map((course, idx) =>
      toGAItem(course, { index: idx + 1 }),
    ),
  });
}

export function trackCategoryView({
  categoryId,
  categoryName,
  categoryType,
  itemCount,
}: {
  categoryId: string;
  categoryName: string;
  categoryType: "category" | "collection";
  itemCount: number;
}) {
  trackFirstPartyEvent({
    eventName: "category_view",
    categoryId,
    quantity: itemCount,
    meta: { categoryName, categoryType },
  });
  event("category_view", {
    category_id: categoryId,
    category_name: categoryName,
    category_type: categoryType,
    item_count: itemCount,
  });
}

export function trackLanguageChange(
  {
    previousLanguage,
    newLanguage,
    source,
    changed,
  }: {
    previousLanguage: "id" | "en";
    newLanguage: "id" | "en";
    source: LanguageChoiceSource;
    changed: boolean;
  },
  options?: { persistAcrossReload?: boolean },
) {
  trackFirstPartyEvent({
    eventName: "language_change",
    preferBeacon: Boolean(options?.persistAcrossReload),
    meta: {
      previousLanguage,
      newLanguage,
      source,
      changed,
    },
  });
  const params = {
    previous_language: previousLanguage,
    new_language: newLanguage,
    language_source: source,
    language_changed: changed,
  };
  if (typeof window === "undefined" || !GA_MEASUREMENT_ID) return;

  if (options?.persistAcrossReload) {
    const gtagLoaded =
      typeof window.gtag === "function" && !window.gtag.__kinonStub;
    if (gtagLoaded) {
      event("language_change", { ...params, transport_type: "beacon" });
      return;
    }
    try {
      const existingRaw = window.sessionStorage.getItem(PENDING_EVENTS_KEY);
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      const next = Array.isArray(existing) ? existing : [];
      next.push({ action: "language_change", params });
      window.sessionStorage.setItem(PENDING_EVENTS_KEY, JSON.stringify(next));
      return;
    } catch {
      event("language_change", { ...params, transport_type: "beacon" });
      return;
    }
  }

  event("language_change", params);
}
