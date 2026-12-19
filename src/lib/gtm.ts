const RAW_GTM_ID = process.env.NEXT_PUBLIC_GTM_ID?.trim() ?? "";

/**
 * Validated Google Tag Manager container ID (e.g. "GTM-XXXXXXX").
 * Empty when GTM is not configured so no script or dataLayer events run.
 */
export const GTM_ID = /^GTM-[A-Z0-9]+$/i.test(RAW_GTM_ID) ? RAW_GTM_ID : "";

declare global {
  interface Window {
    dataLayer?: unknown[];
    __kinonGtmLoaded?: boolean;
  }
}

export function isGtmEnabled(): boolean {
  return Boolean(GTM_ID);
}

/** Push a plain event object to GTM's dataLayer when GTM_ID is configured. */
export function pushDataLayerEvent(
  eventName: string,
  params: Record<string, unknown> = {},
): void {
  if (typeof window === "undefined" || !GTM_ID) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: eventName,
    ...params,
  });
}

/**
 * Push a GA4/GTM ecommerce event following Google's recommended pattern:
 * clear the previous `ecommerce` object before pushing the new payload.
 */
export function pushEcommerceEvent(
  eventName: string,
  ecommerce: Record<string, unknown>,
  extraParams: Record<string, unknown> = {},
): void {
  if (typeof window === "undefined" || !GTM_ID) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ ecommerce: null });
  window.dataLayer.push({
    event: eventName,
    ...extraParams,
    ecommerce,
  });
}
