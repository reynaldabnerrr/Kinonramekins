"use client";

import { Check, Plus } from "lucide-react";
import type { Course } from "@/types";
import { useCart } from "./CartContext";

export default function CatalogAddButton({ course }: { course: Course }) {
  const { addItem, isInCart } = useCart();
  const added = isInCart(course.id);
  const label = added ? "Ditambahkan" : "Tambah ke Keranjang";
  const Icon = added ? Check : Plus;

  return (
    <button
      type="button"
      className={`button ${added ? "button-outline" : "button-dark"}`}
      onClick={() => addItem(course)}
      disabled={added}
      aria-label={`${label}: ${course.name}`}
    >
      <Icon size={16} aria-hidden="true" />
      {label}
    </button>
  );
}
