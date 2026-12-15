import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import { getSite } from "@/lib/site";
import { formatPrice } from "@/lib/catalog";
import CatalogAddButton from "@/components/CatalogAddButton";
import Gallery from "@/components/Gallery";
type Props = { params: Promise<{ id: string }> };
async function detail({ params }: Props) {
  const { id } = await params;
  const { en, courses, categories } = await getSite();
  const course = courses.find((c) => c.id === id);
  if (!course) notFound();
  return {
    course,
    en,
    categories,
    partner: courses.find((c) => c.id === course.bundleWith?.courseId),
  };
}
export async function generateMetadata(props: Props) {
  const { course } = await detail(props);
  return { title: course.name, description: course.description };
}
export default async function Page(props: Props) {
  const { course: c, en, categories, partner } = await detail(props);
  const category = categories.find((x) => x.name === c.category);
  return (
    <main id="konten" className="shell detail">
      <Link
        className="back"
        href={category ? "/menu?kategori=" + category.slug : "/menu"}
      >
        <ArrowLeft size={17} />
        {category?.name}
      </Link>
      <div className="split">
        <Gallery key={c.id} images={c.gallery} name={c.name} />
        <article>
          <p>
            {c.kind === "recipe"
              ? en
                ? "Written recipe"
                : "Resep tertulis"
              : en
                ? "Online baking class"
                : "Kelas baking online"}
          </p>
          <h1>{c.name}</h1>
          <p>{c.description}</p>
          <div className="buy">
            <strong>{formatPrice(c.price)}</strong>
            <CatalogAddButton course={c} />
          </div>
          {partner && c.bundleWith && (
            <p className="offer">
              {en ? "Pair with " : "Paket dengan "}
              <Link className="link" href={"/menu/" + partner.id}>
                {partner.name}
              </Link>{" "}
              · {formatPrice(c.bundleWith.bundlePrice)}{" "}
              {en ? "for both" : "untuk dua kelas"}
            </p>
          )}
          <h2>{en ? "What you’ll make" : "Isi resep"}</h2>
          <p>{c.components}</p>
          {!!c.facilities.length && (
            <>
              <h2>{en ? "What’s included" : "Yang kamu dapat"}</h2>
              <ul>
                {c.facilities.map((f) => (
                  <li key={f}>
                    <Check size={17} />
                    {f}
                  </li>
                ))}
              </ul>
            </>
          )}
        </article>
      </div>
    </main>
  );
}
