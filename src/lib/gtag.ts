export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
declare global {
  interface Window {
    gtag?: (
      event: string,
      action: string,
      params: Record<string, unknown>,
    ) => void;
  }
}
export function event(action: string, params: Record<string, unknown>) {
  if (typeof window !== "undefined") window.gtag?.("event", action, params);
}
