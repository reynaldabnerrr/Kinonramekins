"use client";
import { Check, Plus, ShoppingBag } from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import { trackBundleClick, type BundlePlacement } from "@/lib/gtag";
import type { Course } from "@/types";
import { useCart } from "./CartContext";

export default function BundleAddButton({
  first,
  second,
  bundlePrice,
  compact = false,
  placement = "home_bundle_section",
}: {
  first: Course;
  second: Course;
  bundlePrice: number;
  compact?: boolean;
  placement?: BundlePlacement;
}) {
  const { items, addBundle, setOpen } = useCart();
  const hasFirst = items.some((i) => i.id === first.id);
  const hasSecond = items.some((i) => i.id === second.id);
  const bothAdded = hasFirst && hasSecond;
  const oneAdded = hasFirst !== hasSecond;

  const label = bothAdded
    ? "Paket di keranjang · Lihat"
    : oneAdded
      ? `Lengkapi paket — ${formatPrice(bundlePrice)}`
      : compact
        ? `Ambil berdua — ${formatPrice(bundlePrice)}`
        : `Ambil paket — ${formatPrice(bundlePrice)}`;

  const Icon = bothAdded ? Check : oneAdded ? Plus : ShoppingBag;
  const bundleName =
    first.bundleWith?.label ?? `${first.name} + ${second.name}`;
  const action = bothAdded
    ? "view_cart"
    : oneAdded
      ? "complete_bundle"
      : "add_bundle";

  return (
    <button
      type="button"
      className={compact ? "button bundle-button-compact" : "button"}
      onClick={(event) => {
        trackBundleClick({
          bundleName,
          courses: [first, second],
          bundlePrice,
          placement,
          action,
        });
        if (bothAdded) setOpen(true);
        else addBundle(first, second, event.currentTarget);
      }}
    >
      <Icon size={18} aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
