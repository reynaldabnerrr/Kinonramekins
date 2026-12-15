import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { Instagram, MessageCircle } from "lucide-react";
import "@fontsource-variable/quicksand";
import "./globals.css";
import { CartProvider } from "@/components/CartContext";
import CatalogHeader from "@/components/CatalogHeader";
import LanguagePrompt from "@/components/LanguagePrompt";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import MetaPixel from "@/components/MetaPixel";
import ScrollReveal from "@/components/ScrollReveal";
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
  const needsLanguage = !(await cookies()).has("language-chosen");
  const instagramHandle = instagram.trim().replace(/^@/, "");
  const instagramHref = /^https?:\/\//i.test(instagramHandle)
    ? instagramHandle
    : `https://www.instagram.com/${instagramHandle}`;
  const whatsappHref = `https://wa.me/${whatsapp.replace(/\D/g, "")}`;
  return (
    <html lang={en ? "en" : "id"}>
      <body suppressHydrationWarning>
        <LanguagePrompt required={needsLanguage} />
        <a href="#konten" className="skip">
          {en ? "Skip to content" : "Lewati ke konten"}
        </a>
        <CartProvider courses={courses} en={en} whatsapp={whatsapp}>
          <CatalogHeader en={en} />
          {children}
        </CartProvider>
        <footer className="shell">
          <a href={instagramHref} target="_blank" rel="noopener noreferrer">
            <Instagram size={18} />
            {instagram}
          </a>
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
            <MessageCircle size={18} />
            {whatsapp}
          </a>
          <p>© 2026 Kinonramekins. All rights reserved.</p>
        </footer>
        <Suspense fallback={null}>
          <MetaPixel />
        </Suspense>
        <ScrollReveal />
        <GoogleAnalytics />
      </body>
    </html>
  );
}
