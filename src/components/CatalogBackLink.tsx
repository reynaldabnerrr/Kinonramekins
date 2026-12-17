"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useSyncExternalStore } from "react";
import { getCatalogLocation } from "@/lib/catalog-navigation";

const subscribe = () => () => {};

export default function CatalogBackLink({ category }: { category?: string }) {
  const fallback = category
    ? "/menu?kategori=" + encodeURIComponent(category)
    : "/menu";
  const href = useSyncExternalStore(
    subscribe,
    () => getCatalogLocation(fallback),
    () => fallback,
  );

  return (
    <Link className="back" href={href}>
      <ArrowLeft size={17} />
      Kembali ke menu
    </Link>
  );
}
