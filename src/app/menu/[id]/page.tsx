import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import CatalogAddButton from "@/components/CatalogAddButton";
import { categories, courses, formatPrice } from "@/lib/catalog";

type DetailProps = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return courses.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: DetailProps): Promise<Metadata> {
  const { id } = await params;
  const course = courses.find((item) => item.id === id);
  return { title: course?.name, description: course?.description };
}

export default async function DetailPage({ params }: DetailProps) {
  const { id } = await params;
  const course = courses.find((item) => item.id === id);
  if (!course) notFound();

  const category = categories.find(({ name }) => name === course.category);

  return (
    <main id="konten" className="shell detail">
      <Link href={category ? `/menu?kategori=${category.slug}` : "/menu"} className="back-link">
        <ArrowLeft size={17} aria-hidden="true" /> Kembali ke Pilihan Menu
      </Link>
      <div className="detail-grid">
        {course.image && (
          <div className="detail-image">
            <Image src={course.image} alt={course.name} fill sizes="(max-width: 720px) 92vw, 44vw" />
          </div>
        )}
        <div>
          <p className="eyebrow">{course.category}</p>
          <h1>{course.name}</h1>
          <div className="detail-actions">
            <span>{formatPrice(course.price)}</span>
            <CatalogAddButton course={course} />
          </div>
          <p className="detail-description">{course.description}</p>
          <section className="detail-section">
            <h2>Komponen resep</h2>
            <p>{course.components}</p>
          </section>
          <section className="detail-section">
            <h2>Fasilitas kelas</h2>
            <ul>
              {course.facilities.map((facility) => (
                <li key={facility}>
                  <Check size={17} aria-hidden="true" />
                  {facility.replace(/^[\p{Extended_Pictographic}\uFE0F\u200D]+\s*/u, "")}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
