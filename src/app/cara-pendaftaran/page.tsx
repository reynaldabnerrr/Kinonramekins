import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getSite } from "@/lib/site";
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from "@/lib/jsonld";
import { absoluteUrl, isIndexingEnabled } from "@/lib/site-url";
import FAQ from "@/components/FAQ";
import JsonLd from "@/components/JsonLd";
import WhatsAppLink from "@/components/WhatsAppLink";

export async function generateMetadata(): Promise<Metadata> {
  const { en } = await getSite();
  const title = en ? "How to Enroll & FAQ" : "Cara Pendaftaran & FAQ";
  const description = en
    ? "Learn how to order Kinonramekins online baking classes via WhatsApp, access Google Drive video guides, and join WhatsApp Q&A."
    : "Panduan cara daftar kelas baking online Kinonramekins lewat WhatsApp, akses materi Google Drive tanpa batas waktu, dan tanya jawab.";
  const canonical = absoluteUrl("/cara-pendaftaran");
  const indexable = isIndexingEnabled();

  return {
    title,
    description,
    alternates: { canonical },
    ...(!indexable ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      title: `${title} | Kinonramekins`,
      description,
      url: canonical,
      locale: en ? "en_US" : "id_ID",
      images: [
        {
          url: "/images/og-thumbnail.jpg",
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Kinonramekins`,
      description,
      images: ["/images/og-thumbnail.jpg"],
    },
  };
}

export default async function Guide() {
  const { steps, faq, en, whatsapp } = await getSite();
  const whatsappHref = `https://wa.me/${whatsapp.replace(/\D/g, "")}`;
  return (
    <main className="shell page guide" id="konten">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: en ? "Home" : "Beranda", pathname: "/" },
          {
            name: en ? "How to enroll" : "Cara daftar",
            pathname: "/cara-pendaftaran",
          },
        ])}
      />
      {faq.length > 0 && <JsonLd data={buildFaqJsonLd(faq)} />}
      <section className="split guide-top">
        <div>
          <h1>{en ? "How to enroll" : "Cara Daftar"}</h1>
          <p className="guide-intro">
            {en
              ? "Order on WhatsApp. We’ll help with payment and access."
              : "Checkout lewat WhatsApp. Admin siap bantu proses bayar dan kirim akses kelasnya."}
          </p>
          <Link href="/menu" className="button">
            {en ? "Explore the menu" : "Lihat Menu"}{" "}
            <ArrowUpRight size={18} />
          </Link>
        </div>
        <ol className="guide-steps">
          {steps.map((s, i) => (
            <li key={i}>
              <span>{i + 1}</span>
              <div>
                <h2>{s.title}</h2>
                <p>{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      {faq.length > 0 && (
        <section className="guide-faq" aria-labelledby="faq-title">
          <div className="guide-faq-aside">
            <h2 id="faq-title">
              {en ? "Questions" : "Yang sering ditanya"}
            </h2>
            <p>
              {en
                ? "Still unsure before joining? Reach out to us directly on WhatsApp."
                : "Masih ada yang mau ditanyain sebelum daftar? Chat langsung ke WhatsApp kami."}
            </p>
            <WhatsAppLink
              className="link"
              href={whatsappHref}
              placement="registration_page"
            >
              {whatsapp}
              <ArrowUpRight size={17} aria-hidden="true" />
            </WhatsAppLink>
          </div>
          <FAQ faq={faq} />
        </section>
      )}
    </main>
  );
}
