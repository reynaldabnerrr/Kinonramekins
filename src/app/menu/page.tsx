import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import CatalogAddButton from "@/components/CatalogAddButton";
import { categories, courses, formatPrice } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Pilihan Menu",
  description: "Jelajahi lima kategori kelas baking online dari Kinonramekins.",
};

export default async function MenuPage({ searchParams }: { searchParams: Promise<{ kategori?: string | string[] }> }) {
  const { kategori } = await searchParams;
  const selected = categories.find((category) => category.slug === kategori) ?? categories[0];
  const selection = courses.filter((course) => course.category === selected.name);

  return (
    <main id="konten" className="shell catalog">
      <h1>Pilihan Menu</h1>
      <p className="page-intro">Pilih kategori dan temukan resep yang ingin kamu pelajari.</p>

      <nav className="category-nav" aria-label="Kategori menu">
        {categories.map((category) => (
          <Link
            href={`/menu?kategori=${category.slug}`}
            key={category.slug}
            aria-current={selected.slug === category.slug ? "page" : undefined}
            scroll={false}
          >
            {category.name}
          </Link>
        ))}
      </nav>

      <ul className="course-grid" aria-label={`Kelas ${selected.name}`}>
        {selection.map((course) => (
          <li key={course.id} className="course-card">
            <Link href={`/menu/${course.id}`} className="course-link">
              {course.image && (
                <div className="course-image">
                  <Image src={course.image} alt="" fill sizes="(max-width: 500px) 92vw, (max-width: 880px) 45vw, 30vw" />
                </div>
              )}
              <div className="course-name">
                <h2>{course.name}</h2>
                <ArrowUpRight size={19} aria-hidden="true" />
              </div>
            </Link>
            <div className="course-actions">
              <p>{formatPrice(course.price)}</p>
              <CatalogAddButton course={course} />
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
