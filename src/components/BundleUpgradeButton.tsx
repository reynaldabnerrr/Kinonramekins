"use client";
import { Check, ShoppingBag } from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import { trackBundleClick, type BundlePlacement } from "@/lib/gtag";
import type { Course } from "@/types";
import { useCart } from "./CartContext";

export default function BundleUpgradeButton({
  fromId,
  bundleCourse,
  en,
  compact = false,
  placement = "product_detail",
}: {
  fromId: string;
  bundleCourse: Course;
  en: boolean;
  compact?: boolean;
  placement?: BundlePlacement;
}) {
  const { items, upgradeBundle } = useCart();
  const hasBundle = items.some((i) => i.id === bundleCourse.id);
  const label = hasBundle
    ? en
      ? "Bundle in cart · View"
      : "Paket di keranjang · Lihat"
    : en
      ? `Switch to bundle — ${formatPrice(bundleCourse.price)}`
      : `Ambil paket bundle — ${formatPrice(bundleCourse.price)}`;
  const Icon = hasBundle ? Check : ShoppingBag;

  return (
    <button
      type="button"
      className={compact ? "button bundle-button-compact" : "button"}
      onClick={() => {
        trackBundleClick({
          bundleName: bundleCourse.name,
          courses: [bundleCourse],
          bundlePrice: bundleCourse.price,
          placement,
          action: hasBundle ? "view_cart" : "add_bundle",
        });
        upgradeBundle(fromId, bundleCourse);
      }}
    >
      <Icon size={18} aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
