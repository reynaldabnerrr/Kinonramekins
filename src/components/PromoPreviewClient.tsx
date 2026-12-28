"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Eye } from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import {
  PROMO_DEADLINE_LONG_TEXT,
  PROMO_DISCOUNT_PERCENT,
  PROMO_LABEL,
  PROMO_MIN_SUBTOTAL,
} from "@/lib/promo";
import PromoPopup from "./PromoPopup";

export default function PromoPreviewClient() {
  const [reopenSignal, setReopenSignal] = useState(0);

  return (
    <main id="konten" className="shell page promo-preview-page">
      <Link href="/" className="back">
        <ArrowLeft size={17} aria-hidden="true" />
        Kembali ke beranda
      </Link>
      <div className="promo-preview-panel">
        <span className="promo-eyebrow promo-preview-eyebrow">
          {PROMO_LABEL}
        </span>
        <h1>Pratinjau Popup Promo</h1>
        <p>
          Halaman ini selalu menampilkan popup promo setiap kali dibuka atau
          di-refresh tanpa menyimpan status tutup harian.
        </p>
        <dl className="promo-preview-specs">
          <div>
            <dt>Potongan</dt>
            <dd>
              {PROMO_DISCOUNT_PERCENT}% (min. {formatPrice(PROMO_MIN_SUBTOTAL)})
            </dd>
          </div>
          <div>
            <dt>Berlaku sampai</dt>
            <dd>{PROMO_DEADLINE_LONG_TEXT}</dd>
          </div>
          <div>
            <dt>Pengecualian</dt>
            <dd>Bundle Matilda + London (tidak double diskon)</dd>
          </div>
        </dl>
        <button
          type="button"
          className="button"
          onClick={() => setReopenSignal((count) => count + 1)}
        >
          <Eye size={17} aria-hidden="true" />
          Buka popup lagi
        </button>
      </div>
      <PromoPopup preview reopenSignal={reopenSignal} />
    </main>
  );
}
