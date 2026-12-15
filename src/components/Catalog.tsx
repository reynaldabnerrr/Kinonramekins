"use client";
import { useRef } from "react";
import { ArrowLeft, ArrowRight, Search, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Site } from "@/lib/site";
import type { Course } from "@/types";
import CourseCard from "./CourseCard";
import { LoadOrderProvider } from "./LoadOrder";
import Select from "./Select";
export default function Catalog({
  en,
  courses,
  categories,
}: Pick<Site, "en" | "courses" | "categories">) {
  const params = useSearchParams();
  const results = useRef<HTMLDivElement>(null);
  const search = params.get("q") ?? "";
  const kind = params.get("jenis") ?? "";
  const tagFilter = params.get("kriteria") ?? "";
  const sort = params.get("urutan") ?? "";
  const badgeTabs = [
    {
      slug: "best-seller",
      name: "Best Seller",
      theme: "best-seller",
      match: (course: Course) =>
        course.badge?.trim().toLowerCase() === "best seller",
    },
    {
      slug: "new",
      name: "New",
      theme: "new",
      match: (course: Course) => course.badge?.trim().toLowerCase() === "new",
    },
    {
      slug: "christmas",
      name: "Christmas",
      theme: "christmas",
      match: (course: Course) =>
        course.badge?.trim().toLowerCase().includes("christmas") ?? false,
    },
  ].filter(
    (tab) =>
      !categories.some((c) => c.slug === tab.slug) &&
      courses.some(tab.match),
  );
  const categoryTabs = categories.map((c) => ({
    slug: c.slug,
    name: c.name,
    theme: undefined as string | undefined,
    match: (course: Course) => course.category === c.name,
  }));
  const filterTabs = [...badgeTabs, ...categoryTabs];
  const selected = filterTabs.find((c) => c.slug === params.get("kategori"));
  function href(changes: Record<string, string>) {
    const next = new URLSearchParams(params);
    next.delete("halaman");
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    return "/menu" + (next.size ? "?" + next.toString() : "");
  }
  function updateFilter(key: string, value: string) {
    const next = new URLSearchParams(window.location.search);
    next.delete("halaman");
    if (value) next.set(key, value);
    else next.delete(key);
    const url = "/menu" + (next.size ? "?" + next.toString() : "");
    if (key === "q") window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
  }
  const tagOptions = [
    { value: "gluten-free", label: "Gluten-Free" },
    { value: "no-mixer", label: "No-Mixer" },
    { value: "vegan", label: "Vegan / Eggless" },
    {
      value: "beginner",
      label: en ? "Beginner Friendly" : "Cocok Pemula",
    },
  ].filter((opt) =>
    courses.some((c) => c.tags?.some((t) => t.filter === opt.value)),
  );
  const validTag = tagOptions.some((o) => o.value === tagFilter)
    ? tagFilter
    : "";
  const visible = courses.filter(
    (c) =>
      (!["class", "recipe"].includes(kind) || kind === c.kind) &&
      (!validTag || (c.tags?.some((t) => t.filter === validTag) ?? false)) &&
      (!selected || selected.match(c)) &&
      [
        c.name,
        c.components,
        c.description,
        c.category,
        c.badge ?? "",
        ...(c.tags ?? []).map((t) => t.label),
        c.kind === "recipe" ? "resep recipe" : "kelas class",
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  if (sort === "asc" || sort === "desc")
    visible.sort((a, b) =>
      sort === "asc" ? a.price - b.price : b.price - a.price,
    );
  const pageSize = 8;
  const pages = Math.ceil(visible.length / pageSize);
  const requestedPage = Number(params.get("halaman"));
  const page = Math.min(
    Math.max(1, pages),
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1,
  );
  const start = (page - 1) * pageSize;
  const paginated = visible.slice(start, start + pageSize);
  function focusResults() {
    results.current?.focus({ preventScroll: true });
    results.current?.scrollIntoView({ block: "start" });
  }
  return (
    <>
      <div className="catalog-top">
        <div>
          <h1>{en ? "Pick your next bake" : "Pilih menu favoritmu"}</h1>
          <p className="catalog-intro">
            {en
              ? "Peek inside each recipe, see what’s included, and add your favorites to cart."
              : "Cek isi resep dan fasilitas kelasnya, lalu masukkan pilihanmu ke keranjang."}
          </p>
        </div>
        <div className="filters">
          <label className="catalog-search">
            <span className="sr-only">
              {en ? "Search by bake or ingredient" : "Cari menu atau bahan"}
            </span>
            <Search size={18} />
            <input
              type="search"
              aria-label={en ? "Search" : "Cari"}
              placeholder={
                en ? "Search by bake or ingredient" : "Cari kue atau bahan"
              }
              value={search}
              onChange={(e) => updateFilter("q", e.target.value)}
            />
          </label>
          <div className="filters-selects">
            {courses.some((c) => c.kind === "recipe") && (
              <Select
                label={en ? "Type" : "Tipe"}
                value={kind}
                onChange={(value) => updateFilter("jenis", value)}
                options={[
                  { value: "", label: en ? "All formats" : "Semua tipe" },
                  { value: "class", label: en ? "Video classes" : "Kelas video" },
                  {
                    value: "recipe",
                    label: en ? "Recipes only" : "Resep tertulis",
                  },
                ]}
              />
            )}
            {tagOptions.length > 0 && (
              <Select
                label={en ? "Dietary & Level" : "Kriteria"}
                value={validTag}
                onChange={(value) => updateFilter("kriteria", value)}
                options={[
                  { value: "", label: en ? "All options" : "Semua kriteria" },
                  ...tagOptions,
                ]}
              />
            )}
            <Select
              label={en ? "Sort" : "Urutkan"}
              value={sort}
              onChange={(value) => updateFilter("urutan", value)}
              options={[
                { value: "", label: en ? "Menu order" : "Urutan default" },
                { value: "asc", label: en ? "Lowest price" : "Harga terendah" },
                {
                  value: "desc",
                  label: en ? "Highest price" : "Harga tertinggi",
                },
              ]}
            />
          </div>
        </div>
      </div>
      <nav className="categories" aria-label={en ? "Categories" : "Kategori"}>
        <Link
          scroll={false}
          href={href({ kategori: "" })}
          aria-current={!selected ? "page" : undefined}
        >
          {en ? "All" : "Semua"}
        </Link>
        {badgeTabs.map((c) => (
          <Link
            scroll={false}
            key={c.slug}
            href={href({ kategori: c.slug })}
            data-theme={c.theme}
            aria-current={selected?.slug === c.slug ? "page" : undefined}
          >
            {c.name}
          </Link>
        ))}
        {badgeTabs.length > 0 && categoryTabs.length > 0 && (
          <span className="categories-divider" aria-hidden="true" />
        )}
        {categoryTabs.map((c) => (
          <Link
            scroll={false}
            key={c.slug}
            href={href({ kategori: c.slug })}
            aria-current={selected?.slug === c.slug ? "page" : undefined}
          >
            {c.name}
          </Link>
        ))}
      </nav>
      <div className="catalog-results-heading" ref={results} tabIndex={-1}>
        <div>
          <h2>{selected?.name ?? (en ? "All menus" : "Semua menu")}</h2>
          <p className="catalog-count" role="status" aria-atomic="true">
            {visible.length ? `${start + 1}–${start + paginated.length}` : "0"}
            {en ? " of " : " dari "}
            {visible.length} {en ? "options" : "menu"}
          </p>
        </div>
        {(search || kind || validTag || sort || selected) && (
          <Link href="/menu" scroll={false} className="reset-filters">
            <X size={16} aria-hidden="true" />
            {en ? "Reset filters" : "Reset filter"}
          </Link>
        )}
      </div>
      <LoadOrderProvider
        key={`${selected?.slug ?? "all"}-${kind}-${validTag}-${sort}-${search}-${page}`}
      >
        <div className="cards">
          {paginated.map((course, index) => (
            <CourseCard
              key={course.id}
              course={course}
              en={en}
              order={index}
              eager={index < 4}
            />
          ))}
        </div>
      </LoadOrderProvider>
      {pages > 1 && (
        <nav
          className="pagination"
          aria-label={en ? "Menu pages" : "Halaman menu"}
        >
          {page > 1 ? (
            <Link
              className="page-arrow"
              href={href({ halaman: String(page - 1) })}
              scroll={false}
              onClick={focusResults}
              aria-label={en ? "Previous page" : "Halaman sebelumnya"}
            >
              <ArrowLeft size={18} aria-hidden="true" />
            </Link>
          ) : (
            <span className="page-arrow" aria-disabled="true">
              <ArrowLeft size={18} aria-hidden="true" />
            </span>
          )}
          <div className="page-numbers">
            {Array.from({ length: pages }, (_, i) => i + 1).map((number) => (
              <Link
                key={number}
                href={href({ halaman: String(number) })}
                scroll={false}
                onClick={focusResults}
                aria-current={page === number ? "page" : undefined}
                aria-label={(en ? "Page " : "Halaman ") + number}
              >
                {number}
              </Link>
            ))}
          </div>
          {page < pages ? (
            <Link
              className="page-arrow"
              href={href({ halaman: String(page + 1) })}
              scroll={false}
              onClick={focusResults}
              aria-label={en ? "Next page" : "Halaman berikutnya"}
            >
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          ) : (
            <span className="page-arrow" aria-disabled="true">
              <ArrowRight size={18} aria-hidden="true" />
            </span>
          )}
        </nav>
      )}
      {!visible.length && (
        <div className="empty-results">
          <h2>{en ? "No menus found" : "Menu yang dicari belum ada"}</h2>
          <p>
            {en
              ? "Try another word or category."
              : "Coba kata kunci lain atau cek kategori lain."}
          </p>
          <Link className="link" href="/menu">
            {en ? "Show all menus" : "Lihat semua menu"}
          </Link>
        </div>
      )}
    </>
  );
}
