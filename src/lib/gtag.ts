import type { AppliedBundle } from "@/lib/bundle";
import {
  trackFirstPartyEvent,
  trackFirstPartyEvents,
} from "@/lib/analytics/client";
import {
  track as trackMeta,
  trackCustom as trackMetaCustom,
} from "@/lib/fpixel";
import { pushDataLayerEvent, pushEcommerceEvent } from "@/lib/gtm";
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
  "cart_checkout" | "footer" | "registration_page" | (string & {});

export type BundlePlacement = "home_bundle_section" | "product_detail";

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

function toMetaContents(courses: TrackableCourse[]) {
  return courses.map((course) => ({
    id: course.id,
    quantity: 1,
    item_price: course.price,
  }));
}

export function trackViewItem(course: TrackableCourse) {
  trackFirstPartyEvent({
    eventName: "view_item",
    productId: course.id,
    categoryId: course.category,
  });
  const params = {
    currency: "IDR",
    value: course.price,
    items: [toGAItem(course)],
  };
  void trackMeta("ViewContent", {
    content_ids: [course.id],
    content_name: course.name,
    content_category: course.category,
    content_type: "product",
    value: course.price,
    currency: "IDR",
  });
  pushEcommerceEvent("view_item", params);
  event("view_item", params);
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
  const params = {
    item_list_id: listId,
    item_list_name: listName,
    items: courses.map((course, idx) =>
      toGAItem(course, {
        index: startIndex + idx + 1,
        listId,
        listName,
      }),
    ),
  };
  pushEcommerceEvent("view_item_list", params);
  event("view_item_list", params);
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
  pushEcommerceEvent("select_item", params);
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
  const params = {
    currency: "IDR",
    value,
    items: courses.map((course) => toGAItem(course)),
  };
  void trackMeta("AddToCart", {
    content_ids: courses.map((course) => course.id),
    content_name: courses.map((course) => course.name).join(" + "),
    content_type: "product",
    contents: toMetaContents(courses),
    num_items: courses.length,
    value,
    currency: "IDR",
  });
  pushEcommerceEvent("add_to_cart", params);
  event("add_to_cart", params);
}

export function trackRemoveFromCart(course: TrackableCourse) {
  trackFirstPartyEvent({
    eventName: "remove_from_cart",
    productId: course.id,
    categoryId: course.category,
    quantity: 1,
  });
  const params = {
    currency: "IDR",
    value: course.price,
    items: [toGAItem(course)],
  };
  pushEcommerceEvent("remove_from_cart", params);
  event("remove_from_cart", params);
}

export function trackViewCart(courses: TrackableCourse[], value: number) {
  trackFirstPartyEvent({
    eventName: "view_cart",
    quantity: courses.length,
  });
  const params = {
    currency: "IDR",
    value,
    items: courses.map((course, idx) => toGAItem(course, { index: idx + 1 })),
  };
  pushEcommerceEvent("view_cart", params);
  event("view_cart", params);
}

export function trackBeginCheckout(
  courses: TrackableCourse[],
  value: number,
  bundles: AppliedBundle[],
  options?: { beacon?: boolean },
): Promise<void> {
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
  const ecommerceParams: Record<string, unknown> = {
    currency: "IDR",
    value,
    items: courses.map((course, idx) => toGAItem(course, { index: idx + 1 })),
  };
  if (bundles.length > 0) {
    ecommerceParams.coupon = bundles.map((bundle) => bundle.label).join(", ");
  }
  pushEcommerceEvent("begin_checkout", ecommerceParams);
  const gtagParams: Record<string, unknown> = { ...ecommerceParams };
  if (options?.beacon) {
    gtagParams.transport_type = "beacon";
  }
  event("begin_checkout", gtagParams);
  return trackMeta("InitiateCheckout", {
    content_ids: courses.map((course) => course.id),
    content_type: "product",
    contents: toMetaContents(courses),
    num_items: courses.length,
    value,
    currency: "IDR",
  });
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
}): Promise<void> {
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
  const sharedParams: Record<string, unknown> = {
    placement,
    cta_placement: placement,
  };
  if (typeof window !== "undefined") {
    sharedParams.page_path = window.location.pathname;
  }
  if (typeof value === "number") sharedParams.value = value;
  if (currency) sharedParams.currency = currency;
  if (typeof itemCount === "number") sharedParams.item_count = itemCount;
  if (typeof hasBundle === "boolean") sharedParams.has_bundle = hasBundle;
  if (courses?.length) {
    sharedParams.items = courses.map((course, idx) =>
      toGAItem(course, { index: idx + 1 }),
    );
  }
  pushDataLayerEvent("whatsapp_click", sharedParams);
  const gtagParams: Record<string, unknown> = { ...sharedParams };
  if (beacon) gtagParams.transport_type = "beacon";
  event("whatsapp_click", gtagParams);

  const metaParams: Record<string, unknown> = {
    content_name: placement,
  };
  if (typeof value === "number") metaParams.value = value;
  if (currency) metaParams.currency = currency;
  if (typeof itemCount === "number") metaParams.num_items = itemCount;
  if (courses?.length) {
    metaParams.content_ids = courses.map((course) => course.id);
    metaParams.content_type = "product";
    metaParams.contents = toMetaContents(courses);
  }
  return trackMeta(placement === "cart_checkout" ? "Lead" : "Contact", metaParams);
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
  const params = {
    bundle_name: bundleName,
    placement,
    bundle_action: action,
    currency: "IDR",
    value: bundlePrice,
    items: courses.map((course, idx) => toGAItem(course, { index: idx + 1 })),
  };
  pushDataLayerEvent("bundle_click", params);
  event("bundle_click", params);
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
  const params = {
    category_id: categoryId,
    category_name: categoryName,
    category_type: categoryType,
    item_count: itemCount,
  };
  void trackMetaCustom("ViewCategory", {
    content_id: categoryId,
    content_category: categoryName,
    content_type: categoryType,
    num_items: itemCount,
  });
  pushDataLayerEvent("category_view", params);
  event("category_view", params);
}
