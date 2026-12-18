"use client";
import { Check, ShoppingBag } from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import { trackBundleClick, type BundlePlacement } from "@/lib/gtag";
import type { Course } from "@/types";
import { useCart } from "./CartContext";

export default function BundleUpgradeButton({
  fromId,
  bundleCourse,
  compact = false,
  placement = "product_detail",
}: {
  fromId: string;
  bundleCourse: Course;
  compact?: boolean;
  placement?: BundlePlacement;
}) {
  const { items, upgradeBundle, setOpen } = useCart();
  const hasBundle = items.some((i) => i.id === bundleCourse.id);
  const label = hasBundle
    ? "Bundle di keranjang · Lihat"
    : `Upgrade bundle — ${formatPrice(bundleCourse.price)}`;
  const Icon = hasBundle ? Check : ShoppingBag;

  return (
    <button
      type="button"
      className={compact ? "button bundle-button-compact" : "button"}
      onClick={(event) => {
        trackBundleClick({
          bundleName: bundleCourse.name,
          courses: [bundleCourse],
          bundlePrice: bundleCourse.price,
          placement,
          action: hasBundle ? "view_cart" : "add_bundle",
        });
        if (hasBundle) setOpen(true);
        else upgradeBundle(fromId, bundleCourse, event.currentTarget);
      }}
    >
      <Icon size={18} aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
