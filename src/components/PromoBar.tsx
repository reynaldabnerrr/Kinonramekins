"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Tag, X } from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import {
  PROMO_DEADLINE_TEXT,
  PROMO_DISCOUNT_PERCENT,
  PROMO_LABEL,
  PROMO_MIN_SUBTOTAL,
  dismissPromoBar,
  getPromoCountdown,
  isPromoActive,
  isPromoBarDismissed,
  openPromoPopup,
} from "@/lib/promo";
import { PromoCountdownView, usePromoClock } from "./PromoCountdown";

export default function PromoBar() {
  const pathname = usePathname();
  const now = usePromoClock();
  const [dismissed, setDismissed] = useState(false);

  if (pathname === "/preview") return null;
  if (dismissed || now === null) return null;
  if (isPromoBarDismissed()) return null;
  if (!isPromoActive(now)) return null;

  const countdown = getPromoCountdown(now);

  return (
    <div className="promo-bar" role="region" aria-label={PROMO_LABEL}>
      <div className="shell promo-bar-inner">
        <button
          type="button"
          className="promo-bar-trigger"
          onClick={openPromoPopup}
          aria-label={`Lihat detail ${PROMO_LABEL}: potongan ${PROMO_DISCOUNT_PERCENT}% minimal ${formatPrice(PROMO_MIN_SUBTOTAL)}, berlaku sampai ${PROMO_DEADLINE_TEXT}`}
        >
          <span className="promo-bar-tag">
            <Tag size={12} aria-hidden="true" />
            <span>{PROMO_LABEL}</span>
          </span>
          <span className="promo-bar-copy">
            Potongan <strong>{PROMO_DISCOUNT_PERCENT}%</strong> min.{" "}
            <strong>Rp400rb</strong>
            <span className="promo-bar-sub">
              {" · s/d "}
              {PROMO_DEADLINE_TEXT}
            </span>
          </span>
          {!countdown.expired && (
            <PromoCountdownView countdown={countdown} variant="compact" />
          )}
          <span className="promo-bar-cta">S&amp;K</span>
        </button>
        <button
          type="button"
          className="promo-bar-close"
          aria-label="Tutup banner promo"
          onClick={() => {
            dismissPromoBar();
            setDismissed(true);
          }}
        >
          <X size={14} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
