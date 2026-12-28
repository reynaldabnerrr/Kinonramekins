"use client";

import { Info } from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import {
  PROMO_DISCOUNT_PERCENT,
  PROMO_MIN_SUBTOTAL,
  isPromoActive,
  openPromoPopup,
} from "@/lib/promo";
import { useCart } from "./CartContext";

export default function PromoExclusionNote({
  variant = "bundle-card",
}: {
  variant?: "bundle-card" | "detail";
}) {
  const { promoNow } = useCart();
  if (promoNow === null || !isPromoActive(promoNow)) return null;

  return (
    <p
      className={
        variant === "detail"
          ? "promo-exclusion-note promo-exclusion-detail"
          : "promo-exclusion-note"
      }
    >
      <Info size={13} aria-hidden="true" />
      <span>
        {variant === "detail" ? (
          <>
            Bundle Matilda + London tidak termasuk promo{" "}
            {PROMO_DISCOUNT_PERCENT}% (tidak double diskon). Beli satuan tetap
            dihitung ke min. {formatPrice(PROMO_MIN_SUBTOTAL)}.{" "}
          </>
        ) : (
          <>
            Harga terbaik · tidak digabung promo {PROMO_DISCOUNT_PERCENT}%.{" "}
          </>
        )}
        <button
          type="button"
          className="promo-inline-link"
          onClick={openPromoPopup}
        >
          Detail promo
        </button>
      </span>
    </p>
  );
}
