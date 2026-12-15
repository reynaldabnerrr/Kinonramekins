"use client";
import { useState } from "react";
import { Search } from "lucide-react";
import Link from "next/link";
import type { Site } from "@/lib/site";
import CourseCard from "./CourseCard";
export default function Catalog({
  en,
  courses,
  categories,
  initial,
}: Pick<Site, "en" | "courses" | "categories"> & { initial?: string }) {
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState("");
  const [sort, setSort] = useState("");
  const selected = categories.find((c) => c.slug === initial);
  const visible = courses.filter(
    (c) =>
      (!kind || kind === c.kind) &&
      (!selected || c.category === selected.name) &&
      [
        c.name,
        c.components,
        c.description,
        c.category,
        c.kind === "recipe" ? "resep recipe" : "kelas class",
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  if (sort)
    visible.sort((a, b) =>
      sort === "asc" ? a.price - b.price : b.price - a.price,
    );
  return (
    <>
      <h1>{en ? "Classes & recipes" : "Kelas & resep"}</h1>
      <p className="catalog-intro">
        {en
          ? "Find your next bake. Open a menu to see its recipe components, class materials and price."
          : "Temukan menu yang ingin kamu buat. Buka detailnya untuk melihat komponen resep, fasilitas kelas, dan harga."}
      </p>
      <div className="filters">
        <label>
          <Search size={19} />
          <input
            type="search"
            aria-label={en ? "Search" : "Cari"}
            placeholder={
              en ? "Search by bake or ingredient" : "Cari nama atau bahan"
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        {courses.some((c) => c.kind === "recipe") && (
          <select
            aria-label={en ? "Type" : "Jenis"}
            value={kind}
            onChange={(e) => setKind(e.target.value)}
          >
            <option value="">{en ? "All formats" : "Semua jenis"}</option>
            <option value="class">
              {en ? "Video classes" : "Kelas video"}
            </option>
            <option value="recipe">{en ? "Recipes only" : "Resep saja"}</option>
          </select>
        )}
        <select
          aria-label={en ? "Sort" : "Urutkan"}
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="">{en ? "Menu order" : "Urutan menu"}</option>
          <option value="asc">{en ? "Lowest price" : "Termurah"}</option>
          <option value="desc">{en ? "Highest price" : "Termahal"}</option>
        </select>
      </div>
      <nav className="categories" aria-label={en ? "Categories" : "Kategori"}>
        {[{ slug: "", name: en ? "All" : "Semua" }, ...categories].map((c) => (
          <Link
            scroll={false}
            key={c.slug}
            href={c.slug ? "/menu?kategori=" + c.slug : "/menu"}
            aria-current={
              (selected?.slug ?? "") === c.slug ? "page" : undefined
            }
          >
            {c.name}
          </Link>
        ))}
      </nav>
      <p className="catalog-count" role="status">
        {visible.length} {en ? "options" : "pilihan menu"}
        {selected ? " · " + selected.name : ""}
      </p>
      <div className="cards">
        {visible.map((course) => (
          <CourseCard key={course.id} course={course} en={en} />
        ))}
      </div>
      {!visible.length && (
        <div className="empty-results">
          <h2>{en ? "No matches yet." : "Menu belum ketemu."}</h2>
          <p>
            {en
              ? "No matches. Try another word or category."
              : "Belum ketemu. Coba kata lain atau ganti kategori."}
          </p>
          <Link
            className="link"
            href="/menu"
            onClick={() => {
              setSearch("");
              setKind("");
              setSort("");
            }}
          >
            {en ? "Show all menus" : "Tampilkan semua menu"}
          </Link>
        </div>
      )}
    </>
  );
}
