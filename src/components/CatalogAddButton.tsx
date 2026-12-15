"use client";
import { Plus, Check } from "lucide-react";
import type { Course } from "@/types";
import { useCart } from "./CartContext";
export default function CatalogAddButton({
  course,
  small = false,
}: {
  course: Course;
  small?: boolean;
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
      onClick={() => add(course)}
    >
      <Icon size={19} />
      {!small && label}
    </button>
  );
}
