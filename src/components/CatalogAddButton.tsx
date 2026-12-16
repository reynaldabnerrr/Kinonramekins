"use client";
import { Plus, Check } from "lucide-react";
import { trackBundleClick, type BundlePlacement } from "@/lib/gtag";
import type { Course } from "@/types";
import { useCart } from "./CartContext";

export default function CatalogAddButton({
  course,
  small = false,
  bundlePlacement,
}: {
  course: Course;
  small?: boolean;
  bundlePlacement?: BundlePlacement;
}) {
  const { items, en, add } = useCart();
  const added = items.some((i) => i.id === course.id);
  const label = added
    ? en
      ? "View cart"
      : "Lihat keranjang"
    : en
      ? "Add to cart"
      : "Tambah ke keranjang";
  const Icon = added ? Check : Plus;
  return (
    <button
      className={small ? "round add" : "button"}
      aria-label={label + " " + course.name}
      title={label}
      onClick={() => {
        if (bundlePlacement) {
          trackBundleClick({
            bundleName: course.name,
            courses: [course],
            bundlePrice: course.price,
            placement: bundlePlacement,
            action: added ? "view_cart" : "add_bundle",
          });
        }
        add(course);
      }}
    >
      <Icon size={19} />
      {!small && label}
    </button>
  );
}
