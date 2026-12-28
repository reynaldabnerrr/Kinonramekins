"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Ban, Clock, Percent, X } from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import {
  PROMO_DEADLINE_LONG_TEXT,
  PROMO_DISCOUNT_PERCENT,
  PROMO_LABEL,
  PROMO_MIN_SAVING,
  PROMO_MIN_SUBTOTAL,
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
      <div className="promo-ticket">
        <div className="promo-ticket-top">
          <div className="promo-top-row">
            <span className="promo-eyebrow">{PROMO_LABEL}</span>
            <button
              type="button"
              className="promo-close"
              aria-label="Tutup promo"
              onClick={closePopup}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="promo-hero-band">
            <div className="promo-hero-figure">
              <span className="promo-hero-kicker">Potongan langsung</span>
              <h2 id="promo-dialog-title" className="promo-headline">
                {PROMO_DISCOUNT_PERCENT}
                <span className="promo-percent">%</span>
              </h2>
            </div>

            <div className="promo-seal" aria-hidden="true">
              <svg viewBox="0 0 88 88" width="76" height="76" fill="none">
                <circle
                  cx="44"
                  cy="44"
                  r="41"
                  stroke="#fff9ee"
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                />
                <circle
                  cx="44"
                  cy="44"
                  r="35.5"
                  stroke="#fff9ee"
                  strokeWidth="1.5"
                  strokeDasharray="3 2.8"
                />
                <text
                  x="44"
                  y="37"
                  textAnchor="middle"
                  fill="#fff9ee"
                  fontFamily="Kollektif, sans-serif"
                  fontWeight="700"
                  fontSize="8.2"
                  letterSpacing="0.9"
                >
                  OTOMATIS
                </text>
                <text
                  x="44"
                  y="49"
                  textAnchor="middle"
                  fill="#fff9ee"
                  fontFamily="Kollektif, sans-serif"
                  fontWeight="700"
                  fontSize="8.2"
                  letterSpacing="0.8"
                >
                  DI
                </text>
                <text
                  x="44"
                  y="60"
                  textAnchor="middle"
                  fill="#fff9ee"
                  fontFamily="Kollektif, sans-serif"
                  fontWeight="700"
                  fontSize="7.8"
                  letterSpacing="0.6"
                >
                  KERANJANG
                </text>
              </svg>
            </div>
          </div>

          <p id="promo-dialog-desc" className="promo-hero-sub">
            Minimal transaksi{" "}
            <strong>{formatPrice(PROMO_MIN_SUBTOTAL)}</strong> · hemat mulai{" "}
            <strong>{formatPrice(PROMO_MIN_SAVING)}</strong>
          </p>
        </div>

        <div className="promo-tear" aria-hidden="true">
          <span className="promo-perforation" />
        </div>

        <div className="promo-ticket-bottom">
          <div className="promo-timer-wrap">
            <span className="promo-timer-caption">Berakhir dalam</span>
            <PromoCountdownLive variant="tiles" preview={preview} />
          </div>

          <ul className="promo-rules" aria-label="Ketentuan promo">
            <li>
              <span className="promo-rule-icon" aria-hidden="true">
                <Percent size={14} />
              </span>
              <span>
                Potongan <strong>{PROMO_DISCOUNT_PERCENT}%</strong> dihitung
                otomatis saat belanja min.{" "}
                <strong>{formatPrice(PROMO_MIN_SUBTOTAL)}</strong>.
              </span>
            </li>
            <li>
              <span className="promo-rule-icon" aria-hidden="true">
                <Clock size={14} />
              </span>
              <span>
                Berlaku hingga <strong>{PROMO_DEADLINE_LONG_TEXT}</strong>.
              </span>
            </li>
            <li>
              <span className="promo-rule-icon" aria-hidden="true">
                <Ban size={14} />
              </span>
              <span>
                Bundle <strong>Matilda + London</strong> dikecualikan dari promo
                (tidak bisa double diskon). Beli satuan tetap dihitung.
              </span>
            </li>
          </ul>

          <div className="promo-actions">
            {isOnMenu || preview ? (
              <button
                type="button"
                className="button promo-cta"
                onClick={closePopup}
              >
                {preview ? "Tutup Pratinjau" : "Mulai Pilih Menu"}
                <ArrowUpRight size={17} aria-hidden="true" />
              </button>
            ) : (
              <Link
                href="/menu"
                className="button promo-cta"
                onClick={closePopup}
              >
                Lihat Pilihan Menu
                <ArrowUpRight size={17} aria-hidden="true" />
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
        </div>
      </div>
    </dialog>
  );
}
