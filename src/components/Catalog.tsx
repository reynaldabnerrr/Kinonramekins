"use client";
import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { isNewMenu } from "@/lib/catalog";
import { trackCategoryView, trackViewItemList } from "@/lib/gtag";
import type { Site } from "@/lib/site";
import type { Course } from "@/types";
import CourseCard from "./CourseCard";
import { LoadOrderProvider } from "./LoadOrder";
import Select from "./Select";

function TabIcon({ theme }: { theme?: string }) {
  if (theme === "best-seller") {
    return (
      <svg width={15} height={15} viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M8 1.6l1.75 3.55 3.92.57-2.83 2.76.67 3.9L8 10.54l-3.51 1.84.67-3.9L2.33 5.72l3.92-.57L8 1.6Z"
          fill="currentColor"
        />
      </svg>
    );
  }
  if (theme === "new") {
    return (
      <svg width={15} height={15} viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M8 1.5L9.45 6.55L14.5 8L9.45 9.45L8 14.5L6.55 9.45L1.5 8L6.55 6.55L8 1.5Z"
          fill="currentColor"
        />
        <circle cx="13" cy="3" r="1.1" fill="currentColor" />
      </svg>
    );
  }
  if (theme === "christmas") {
    return (
      <svg width={15} height={15} viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M8 1.5L11.6 6.2H9.4L12.6 10.2H9.8L13.2 13.5H2.8L6.2 10.2H3.4L6.6 6.2H4.4L8 1.5Z"
          fill="currentColor"
        />
        <rect x="7" y="13.2" width="2" height="2" rx="0.4" fill="currentColor" />
      </svg>
    );
  }
  return null;
}
export default function Catalog({
  en,
  courses,
  categories,
}: Pick<Site, "en" | "courses" | "categories">) {
  const params = useSearchParams();
  const results = useRef<HTMLDivElement>(null);
  const kind = params.get("jenis") ?? "";
  const tagFilter = params.get("kriteria") ?? "";
  const sort = params.get("urutan") ?? "";
  const filterLabel = en ? "Filter menus" : "Filter menu";
  const sortLabel = en ? "Sort by" : "Urutkan";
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
      match: isNewMenu,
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
    window.history.pushState(null, "", url);
  }
  const tagOptions = [
    { value: "gluten-free", label: en ? "Gluten-free" : "Bebas gluten" },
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
      (!selected || selected.match(c)),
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

  const listId = selected ? `catalog_${selected.slug}` : "catalog_all";
  const listName = selected
    ? selected.name
    : en
      ? "All menus"
      : "Semua menu";
  const paginatedIds = paginated.map((c) => c.id).join(",");

  const lastCategorySlugRef = useRef<string | null>(null);
  const lastListKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!selected) {
      lastCategorySlugRef.current = null;
      return;
    }
    if (lastCategorySlugRef.current === selected.slug) return;
    lastCategorySlugRef.current = selected.slug;
    trackCategoryView({
      categoryId: selected.slug,
      categoryName: selected.name,
      categoryType: selected.theme ? "collection" : "category",
      itemCount: visible.length,
    });
  }, [selected, visible.length]);

  useEffect(() => {
    if (!paginated.length) return;

    const listKey = `${listId}|${kind}|${validTag}|${sort}|${page}|${paginatedIds}`;
    if (lastListKeyRef.current === listKey) return;
    lastListKeyRef.current = listKey;

    trackViewItemList({
      listId,
      listName,
      courses: paginated,
      startIndex: start,
    });
  }, [listId, listName, kind, validTag, sort, page, paginatedIds, paginated, start]);

  function focusResults() {
    results.current?.focus({ preventScroll: true });
    results.current?.scrollIntoView({ block: "start" });
  }
  return (
    <>
      <div className="catalog-top">
        <h1>Menu</h1>
        <div className="filters">
          <div className="filters-selects">
            {categoryTabs.length > 0 && (
              <div className="mobile-category-select">
                <Select
                  label={en ? "Category" : "Kategori"}
                  value={
                    categoryTabs.some((c) => c.slug === selected?.slug)
                      ? (selected?.slug ?? "")
                      : ""
                  }
                  onChange={(value) => updateFilter("kategori", value)}
                  options={[
                    {
                      value: "",
                      label: en ? "All categories" : "Semua kategori",
                      shortLabel: en ? "Category" : "Kategori",
                    },
                    ...categoryTabs.map((c) => ({
                      value: c.slug,
                      label: c.name,
                    })),
                  ]}
                />
              </div>
            )}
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
                label={filterLabel}
                value={validTag}
                onChange={(value) => updateFilter("kriteria", value)}
                options={[
                  {
                    value: "",
                    label: en ? "Show all" : "Tampilkan semua",
                    shortLabel: filterLabel,
                  },
                  ...tagOptions,
                ]}
              />
            )}
            <Select
              label={sortLabel}
              value={sort}
              onChange={(value) => updateFilter("urutan", value)}
              options={[
                { value: "", label: sortLabel },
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
        <div className="categories-bar">
          <div className="categories-group">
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
                <TabIcon theme={c.theme} />
                {c.name}
              </Link>
            ))}
          </div>
          {categoryTabs.length > 0 && (
            <>
              <span className="categories-divider" aria-hidden="true" />
              <div className="categories-group categories-baking">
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
              </div>
            </>
          )}
        </div>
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
        {(kind || validTag || sort || selected) && (
          <Link href="/menu" scroll={false} className="reset-filters">
            <X size={16} aria-hidden="true" />
            {en ? "Reset filters" : "Reset filter"}
          </Link>
        )}
      </div>
      <LoadOrderProvider
        key={`${selected?.slug ?? "all"}-${kind}-${validTag}-${sort}-${page}`}
      >
        <div className="cards">
          {paginated.map((course, index) => (
            <CourseCard
              key={course.id}
              course={course}
              en={en}
              order={index}
              eager={index < 4}
              listId={listId}
              listName={listName}
              index={start + index + 1}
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
