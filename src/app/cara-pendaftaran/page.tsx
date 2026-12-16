import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getSite } from "@/lib/site";
import FAQ from "@/components/FAQ";
import WhatsAppLink from "@/components/WhatsAppLink";
export const metadata = { title: "Cara daftar" };
export default async function Guide() {
  const { steps, faq, en, whatsapp } = await getSite();
  const whatsappHref = `https://wa.me/${whatsapp.replace(/\D/g, "")}`;
  return (
    <main className="shell page guide" id="konten">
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
