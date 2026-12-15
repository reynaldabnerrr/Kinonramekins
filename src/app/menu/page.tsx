import { getSite } from "@/lib/site";
import Catalog from "@/components/Catalog";
export const metadata = { title: "Kelas & resep" };
export default async function MenuPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string }>;
}) {
  const { en, courses, categories } = await getSite();
  return (
    <main id="konten" className="shell page">
      <Catalog
        {...{ en, courses, categories }}
        initial={(await searchParams).kategori}
      />
    </main>
  );
}
