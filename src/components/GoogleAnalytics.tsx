import Script from "next/script";
import { GA_MEASUREMENT_ID } from "@/lib/gtag";
import GtagPendingFlusher from "./GtagPendingFlusher";

export default function GoogleAnalytics() {
  if (!GA_MEASUREMENT_ID) return null;

  return (
    <>
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          if (typeof window.gtag !== "function") {
            window.gtag = function () { window.dataLayer.push(arguments); };
            window.gtag.__kinonStub = true;
          }
          if (!window.__kinonGtagConfigured) {
            window.__kinonGtagConfigured = true;
            window.gtag('js', new Date());
            window.gtag('config', '${GA_MEASUREMENT_ID}');
          }
        `}
      </Script>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <GtagPendingFlusher />
    </>
  );
}
