import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Instagram, MessageCircle } from "lucide-react";
import "@fontsource-variable/dm-sans";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";
import { CartProvider } from "@/components/CartContext";
import CatalogHeader from "@/components/CatalogHeader";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import MetaPixel from "@/components/MetaPixel";
import { instagramHandle, whatsappDisplay } from "@/lib/catalog";

export const viewport: Viewport = { themeColor: "#fff9ee" };

export const metadata: Metadata = {
  title: { default: "Kinonramekins | Kelas Baking Online", template: "%s | Kinonramekins" },
  description: "Belajar baking dari rumah lewat video panduan, resep tertulis, dan grup konsultasi Kinonramekins.",
  icons: { icon: "/images/favicon.png" },
  openGraph: { type: "website", siteName: "Kinonramekins", locale: "id_ID" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>
        <a className="skip-link" href="#konten">Lewati ke konten</a>
        <CartProvider>
          <CatalogHeader />
          {children}
          <footer className="site-footer">
            <div className="shell footer-inner">
              <Link href="/" aria-label="Kinonramekins, beranda" className="wordmark">
                <Image src="/images/logo.png" width={170} height={170} alt="Kinonramekins" />
              </Link>
              <ul className="footer-contacts">
                <li><Instagram size={17} aria-hidden="true" /><span className="sr-only">Instagram </span>{instagramHandle}</li>
                <li><MessageCircle size={17} aria-hidden="true" /><span className="sr-only">WhatsApp </span>{whatsappDisplay}</li>
              </ul>
              <Link href="/privacy" className="privacy-link">Kebijakan Privasi</Link>
            </div>
          </footer>
        </CartProvider>
        <Suspense fallback={null}><MetaPixel /></Suspense>
        <GoogleAnalytics />
      </body>
    </html>
  );
}
