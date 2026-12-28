"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, X } from "lucide-react";
import {
  PROMO_DEADLINE_TEXT,
  PROMO_DISCOUNT_PERCENT,
  PROMO_OPEN_EVENT,
  dismissPromoForToday,
  isPromoActive,
  shouldShowPromoToday,
} from "@/lib/promo";
import { useCart } from "./CartContext";
import PromoCountdownLive from "./PromoCountdown";

export interface PromoPopupProps {
  /** Preview mode ignores daily dismissal and expiration so the popup always opens. */
  preview?: boolean;
  /** Optional counter incremented by /preview to reopen the popup on demand. */
  reopenSignal?: number;
}

export default function PromoPopup({
  preview = false,
  reopenSignal = 0,
}: PromoPopupProps) {
  const pathname = usePathname();
  const { open: cartOpen, promoNow } = useCart();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const triggeredRef = useRef(false);
  const [manualOpenCount, setManualOpenCount] = useState(0);

  const isPreviewRoute = pathname === "/preview";
  const skipGlobal = !preview && isPreviewRoute;
  const active =
    !skipGlobal &&
    (preview || (promoNow !== null && isPromoActive(promoNow)));

  const openModal = useCallback((modal: HTMLDialogElement) => {
    if (modal.open) return;
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    delete modal.dataset.state;
    modal.showModal();
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) {
      modal.dataset.state = "open";
      return;
    }
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (modal.open) modal.dataset.state = "open";
      });
    });
  }, []);

  function closePopup() {
    const el = dialogRef.current;
    if (!preview) dismissPromoForToday();
    if (!el || !el.open) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReducedMotion || el.dataset.state !== "open") {
      delete el.dataset.state;
      el.close();
      return;
    }

    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    el.dataset.state = "closing";
    const finish = () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      el.removeEventListener("transitionend", onEnd);
      delete el.dataset.state;
      if (el.open) el.close();
    };
    const onEnd = (event: TransitionEvent) => {
      if (event.target === el && event.propertyName === "transform") {
        finish();
      }
    };
    el.addEventListener("transitionend", onEnd);
    closeTimerRef.current = window.setTimeout(finish, 340);
  }

  // Listen for manual open events from PromoBar or bundle detail links.
  useEffect(() => {
    if (skipGlobal) return;
    const handleOpen = () => {
      if (!preview && !isPromoActive()) return;
      triggeredRef.current = true;
      setManualOpenCount((c) => c + 1);
    };
    window.addEventListener(PROMO_OPEN_EVENT, handleOpen);
    return () => window.removeEventListener(PROMO_OPEN_EVENT, handleOpen);
  }, [preview, skipGlobal]);

  useEffect(() => {
    if (manualOpenCount === 0 || skipGlobal) return;
    const el = dialogRef.current;
    if (!el) return;
    const frame = window.requestAnimationFrame(() => openModal(el));
    return () => window.cancelAnimationFrame(frame);
  }, [manualOpenCount, openModal, skipGlobal]);

  useEffect(() => {
    if (skipGlobal) return;
    const el = dialogRef.current;
    if (!el) return;

    if (preview) {
      const frame = window.requestAnimationFrame(() => openModal(el));
      return () => window.cancelAnimationFrame(frame);
    }

    if (triggeredRef.current || cartOpen || promoNow === null) return;
    if (!shouldShowPromoToday(promoNow)) {
      triggeredRef.current = true;
      return;
    }

    const timer = window.setTimeout(() => {
      if (triggeredRef.current || !dialogRef.current) return;
      if (
        document.querySelector(".cart-drawer[open]") ||
        !shouldShowPromoToday()
      ) {
        return;
      }
      triggeredRef.current = true;
      openModal(dialogRef.current);
    }, 550);

    return () => {
      window.clearTimeout(timer);
    };
  }, [cartOpen, openModal, preview, promoNow, reopenSignal, skipGlobal]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (
      !preview &&
      promoNow !== null &&
      !isPromoActive(promoNow) &&
      dialogRef.current?.open
    ) {
      delete dialogRef.current.dataset.state;
      dialogRef.current.close();
    }
  }, [preview, promoNow]);

  if (!active) return null;

  const isOnMenu = pathname === "/menu";

  return (
    <dialog
      ref={dialogRef}
      className="promo-dialog"
      aria-labelledby="promo-dialog-title"
      aria-describedby="promo-dialog-desc"
      onCancel={(event) => {
        event.preventDefault();
        closePopup();
      }}
      onClose={() => {
        if (dialogRef.current) delete dialogRef.current.dataset.state;
        if (!preview) dismissPromoForToday();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) closePopup();
      }}
    >
      <div className="promo-showcase">
        <div className="promo-stage">
          <button
            type="button"
            className="promo-close"
            aria-label="Tutup promo"
            onClick={closePopup}
          >
            <X size={18} aria-hidden="true" />
          </button>

          <span className="promo-pill-eyebrow">Spesial Akhir Tahun</span>

          <div className="promo-cookie-wrap" aria-hidden="true">
            <Image
              src="/images/hero-cookie.webp"
              alt=""
              width={220}
              height={184}
              priority={preview}
              className="promo-cookie-img"
            />
          </div>
        </div>

        <div className="promo-content">
          <div className="promo-offer">
            <h2 id="promo-dialog-title" className="promo-headline">
              Diskon <span>{PROMO_DISCOUNT_PERCENT}%</span>
            </h2>
            <p id="promo-dialog-desc" className="promo-tagline">
              Saatnya wujudkan bake favoritmu di rumah.
              <br />
              Berlaku min. belanja <strong>Rp400rb</strong>.
            </p>
          </div>

          <div className="promo-urgency">
            <span className="promo-urgency-label">
              Hingga {PROMO_DEADLINE_TEXT}
            </span>
            <PromoCountdownLive variant="compact" preview={preview} />
          </div>

          <div className="promo-actions">
            {isOnMenu || preview ? (
              <button
                type="button"
                className="button promo-cta"
                onClick={closePopup}
              >
                Mulai Pilih Menu
                <ArrowUpRight size={18} aria-hidden="true" />
              </button>
            ) : (
              <Link
                href="/menu"
                className="button promo-cta"
                onClick={closePopup}
              >
                Belanja Sekarang
                <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            )}
            <button
              type="button"
              className="promo-dismiss"
              onClick={closePopup}
            >
              Nanti saja
            </button>
          </div>

          <p className="promo-footnote">
            *Di luar bundle Matilda + London (no double diskon).
          </p>
        </div>
      </div>
    </dialog>
  );
}
