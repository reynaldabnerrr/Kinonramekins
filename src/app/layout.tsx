import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Instagram } from "lucide-react";
import "@fontsource-variable/quicksand";
import "./globals.css";
import { CartProvider } from "@/components/CartContext";
import CatalogHeader from "@/components/CatalogHeader";
import PromoBar from "@/components/PromoBar";
import PromoPopup from "@/components/PromoPopup";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import GoogleTagManager, {
  GoogleTagManagerNoScript,
} from "@/components/GoogleTagManager";
import FirstPartyPageTracker from "@/components/FirstPartyPageTracker";
import MetaPixel from "@/components/MetaPixel";
import WhatsAppLink from "@/components/WhatsAppLink";
import { getSite } from "@/lib/site";
import { getSiteUrl, isIndexingEnabled } from "@/lib/site-url";
import type { CartCourse } from "@/types";
export const viewport: Viewport = { themeColor: "#fff9ee" };

export async function generateMetadata(): Promise<Metadata> {
  const metadataBase = new URL(getSiteUrl());
  const indexable = isIndexingEnabled();
  const googleVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim();
  const description =
    "Belajar membuat kue kering, bolu, roti, dan pastri dari rumah dengan video panduan, resep tertulis, dan konsultasi WhatsApp.";
  return {
    metadataBase,
    title: {
      default: "Kinonramekins",
      template: "%s | Kinonramekins",
    },
    description,
    icons: { icon: "/images/favicon.png" },
    robots: indexable
      ? { index: true, follow: true }
      : {
          index: false,
          follow: false,
          googleBot: { index: false, follow: false },
        },
    ...(googleVerification
      ? { verification: { google: googleVerification } }
      : {}),
    openGraph: {
      type: "website",
      siteName: "Kinonramekins",
      title: "Kinonramekins",
      description,
      images: [
        {
          url: "/images/og-thumbnail.jpg",
          width: 1200,
          height: 630,
          alt: "Kinonramekins — Kelas Membuat Kue Daring & Resep Kue",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Kinonramekins",
      description,
      images: ["/images/og-thumbnail.jpg"],
    },
  };
}
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { courses, instagram, whatsapp } = await getSite();
  const cartCourses: CartCourse[] = courses.map((c) => ({
    id: c.id,
    name: c.name,
    category: c.category,
    kind: c.kind,
    price: c.price,
    gallery: c.gallery.slice(0, 1),
    badge: c.badge,
    bundleWith: c.bundleWith,
  }));
  const instagramHandle = instagram.trim().replace(/^@/, "");
  const instagramHref = /^https?:\/\//i.test(instagramHandle)
    ? instagramHandle
    : `https://www.instagram.com/${instagramHandle}`;
  const whatsappHref = `https://wa.me/${whatsapp.replace(/\D/g, "")}`;
  return (
    <html lang="id">
      <head>
        <link
          rel="preconnect"
          href="https://cdn.sanity.io"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://cdn.sanity.io" />
        <link
          rel="preload"
          href="/fonts/Kollektif.ttf"
          as="font"
          type="font/ttf"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/Kollektif-Bold.ttf"
          as="font"
          type="font/ttf"
          crossOrigin="anonymous"
        />
      </head>
      <body suppressHydrationWarning>
        <GoogleTagManagerNoScript />
        <a href="#konten" className="skip">
          Lewati ke konten
        </a>
        <CartProvider courses={cartCourses} whatsapp={whatsapp}>
          <PromoBar />
          <CatalogHeader />
          <PromoPopup />
          {children}
        </CartProvider>
        <footer className="shell">
          <a href={instagramHref} target="_blank" rel="noopener noreferrer">
            <Instagram size={18} />
            {instagram}
          </a>
          <WhatsAppLink href={whatsappHref} placement="footer">
            <svg
              width={18}
              height={18}
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M7.7 19.8A9.2 9.2 0 1 0 4.05 16.3L2.7 21.1Z"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M16.6 13.7c-.25-.13-1.48-.73-1.71-.81-.23-.08-.4-.13-.57.13-.17.25-.65.81-.8.98-.15.17-.29.19-.54.06-.25-.13-1.06-.39-2.02-1.25-.75-.67-1.25-1.49-1.4-1.74-.15-.25-.02-.39.11-.51.11-.11.25-.29.38-.44.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.13-.57-1.36-.78-1.86-.2-.49-.41-.42-.57-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.09s.9 2.42 1.02 2.59c.13.17 1.77 2.7 4.29 3.79.6.26 1.07.41 1.43.53.6.19 1.15.16 1.58.1.48-.07 1.48-.61 1.69-1.19.21-.59.21-1.09.15-1.19-.06-.1-.23-.17-.48-.3Z"
                fill="currentColor"
              />
            </svg>
            {whatsapp}
          </WhatsAppLink>
          <p>© 2026 Kinonramekins. All rights reserved.</p>
        </footer>
        <Suspense fallback={null}>
          <MetaPixel />
        </Suspense>
        <FirstPartyPageTracker />
        <GoogleTagManager />
        <GoogleAnalytics />
      </body>
    </html>
  );
}
