import type { Metadata } from "next";
import PromoPreviewClient from "@/components/PromoPreviewClient";

export const metadata: Metadata = {
  title: "Preview Popup Promo",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function PreviewPage() {
  return <PromoPreviewClient />;
}
