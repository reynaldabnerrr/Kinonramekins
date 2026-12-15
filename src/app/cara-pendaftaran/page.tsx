import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { getSite } from "@/lib/site";
export const metadata = { title: "Cara daftar" };
export default async function Guide() {
  const { steps, faq, en } = await getSite();
  return (
    <main className="shell page split guide" id="konten">
      <div>
        <h1>{en ? "How to order" : "Cara daftar"}</h1>
        <Link href="/menu" className="button">
          {en ? "Explore classes" : "Lihat semua kelas"}{" "}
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
        {faq.map((q, i) => (
          <details key={i}>
            <summary>
              {q.title}
              <Plus size={18} />
            </summary>
            <p>{q.text}</p>
          </details>
        ))}
      </div>
    </main>
  );
}
