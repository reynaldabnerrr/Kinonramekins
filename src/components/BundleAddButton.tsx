"use client";
import { Check, Plus, ShoppingBag } from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import type { Course } from "@/types";
import { useCart } from "./CartContext";

export default function BundleAddButton({
  first,
  second,
  bundlePrice,
  en,
  compact = false,
}: {
  first: Course;
  second: Course;
  bundlePrice: number;
  en: boolean;
  compact?: boolean;
}) {
  const { items, addBundle } = useCart();
  const hasFirst = items.some((i) => i.id === first.id);
  const hasSecond = items.some((i) => i.id === second.id);
  const bothAdded = hasFirst && hasSecond;
  const oneAdded = hasFirst !== hasSecond;

  const label = bothAdded
    ? en
      ? "Bundle in cart · View"
      : "Paket di keranjang · Lihat"
    : oneAdded
      ? en
        ? `Complete bundle — ${formatPrice(bundlePrice)}`
        : `Lengkapi paket — ${formatPrice(bundlePrice)}`
      : compact
        ? en
          ? `Add both — ${formatPrice(bundlePrice)}`
          : `Ambil berdua — ${formatPrice(bundlePrice)}`
        : en
          ? `Add bundle — ${formatPrice(bundlePrice)}`
          : `Ambil paket — ${formatPrice(bundlePrice)}`;

  const Icon = bothAdded ? Check : oneAdded ? Plus : ShoppingBag;

  return (
    <button
      type="button"
      className={compact ? "button bundle-button-compact" : "button"}
      onClick={() => addBundle(first, second)}
    >
      <Icon size={18} aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
