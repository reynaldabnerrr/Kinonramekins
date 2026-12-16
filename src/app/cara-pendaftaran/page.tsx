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
  const title = "Cara Pendaftaran dan Tanya Jawab";
  const description =
    "Panduan cara daftar kelas membuat kue daring Kinonramekins lewat WhatsApp, akses materi Google Drive tanpa batas waktu, dan tanya jawab.";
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
      locale: "id_ID",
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
  const { steps, faq, whatsapp } = await getSite();
  const whatsappHref = `https://wa.me/${whatsapp.replace(/\D/g, "")}`;
  return (
    <main className="shell page guide" id="konten">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Beranda", pathname: "/" },
          {
            name: "Cara daftar",
            pathname: "/cara-pendaftaran",
          },
        ])}
      />
      {faq.length > 0 && <JsonLd data={buildFaqJsonLd(faq)} />}
      <section className="split guide-top">
        <div>
          <h1>Cara Daftar</h1>
          <p className="guide-intro">
            Pesan lewat WhatsApp. Admin siap bantu proses bayar dan kirim akses
            kelasnya.
          </p>
          <Link href="/menu" className="button">
            Lihat Menu <ArrowUpRight size={18} />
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
            <h2 id="faq-title">FAQ</h2>
            <p>
              Masih ada yang mau ditanyain sebelum daftar? Hubungi kami lewat
              WhatsApp.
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
