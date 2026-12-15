import { getSite } from "@/lib/site";
import Catalog from "@/components/Catalog";
export const metadata = { title: "Kelas & resep" };
export default async function MenuPage() {
  const { en, courses, categories } = await getSite();
  return (
    <main id="konten" className="shell page catalog-page">
      <Catalog {...{ en, courses, categories }} />
    </main>
  );
}
