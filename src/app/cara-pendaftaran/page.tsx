import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getSite } from "@/lib/site";
import FAQ from "@/components/FAQ";
export const metadata = { title: "Cara daftar" };
export default async function Guide() {
  const { steps, faq, en } = await getSite();
  return (
    <main className="shell page split guide" id="konten">
      <div>
        <p className="eyebrow">
          {en ? "A few steps to your first bake" : "Selangkah lagi ke dapurmu"}
        </p>
        <h1>{en ? "How to enroll" : "Cara Pendaftaran"}</h1>
        <p className="guide-intro">
          {en
            ? "Choose a class, send your order, and we’ll guide you through payment and access to your materials."
            : "Pilih kelas, kirim pesanan, lalu admin akan membantu pembayaran dan akses materimu."}
        </p>
        <Link href="/menu" className="button">
          {en ? "Explore the menu" : "Lihat Pilihan Menu"}{" "}
          <ArrowUpRight size={18} />
        </Link>
      </div>
      <div>
        <ol>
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
        {faq.length > 0 && <h2>{en ? "Questions" : "Tanya jawab"}</h2>}
        <FAQ faq={faq} />
      </div>
    </main>
  );
}
