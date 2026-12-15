import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Instagram, MessageCircle } from "lucide-react";
import "@fontsource-variable/quicksand";
import "./globals.css";
import { CartProvider } from "@/components/CartContext";
import CatalogHeader from "@/components/CatalogHeader";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import MetaPixel from "@/components/MetaPixel";
import { getSite } from "@/lib/site";
export const viewport: Viewport = { themeColor: "#fff9ee" };
export const metadata: Metadata = {
  title: {
    default: "Kinonramekins | Kelas Baking Online & Resep Kue",
    template: "%s | Kinonramekins",
  },
  description:
    "Belajar membuat cookies, cake, roti, dan pastry dari rumah dengan video, resep tertulis, dan konsultasi WhatsApp.",
  icons: { icon: "/images/favicon.png" },
};
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { en, courses, instagram, whatsapp } = await getSite();
  return (
    <html lang={en ? "en" : "id"}>
      <body>
        <a href="#konten" className="skip">
          {en ? "Skip to content" : "Lewati ke konten"}
        </a>
        <CartProvider courses={courses} en={en} whatsapp={whatsapp}>
          <CatalogHeader en={en} />
          {children}
        </CartProvider>
        <footer className="shell">
          <span>
            <Instagram size={18} />
            {instagram}
          </span>
          <span>
            <MessageCircle size={18} />
            {whatsapp}
          </span>
          <Link href="/privacy">
            {en ? "Privacy policy" : "Kebijakan privasi"}
          </Link>
          <a href="https://bnffonts.com/">Kollektif by Brave New Fonts</a>
        </footer>
        <Suspense fallback={null}>
          <MetaPixel />
        </Suspense>
        <GoogleAnalytics />
      </body>
    </html>
  );
}
