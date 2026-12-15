"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, ShoppingBag, Trash2, X } from "lucide-react";
import { formatPrice, whatsappNumber } from "@/lib/catalog";
import { PAYDAY_RATE } from "@/lib/promo";
import { useCart } from "./CartContext";

export default function CartDrawer() {
  const dialog = useRef<HTMLDialogElement>(null);
  const { items, removeItem, subtotal, appliedBundles, appliedPromo, discount, total } = useCart();
  const discountLabel = appliedPromo === "payday" ? `Diskon Payday ${PAYDAY_RATE * 100}%` : "Diskon bundle";
  const orderLines = items.map((course, index) => `${index + 1}. ${course.name.replace(/\s+/g, " ")} – ${formatPrice(course.price)}`);
  const bundleLines = appliedPromo === "bundle"
    ? appliedBundles.map((bundle) => `${bundle.label} ${bundle.courses.map((course) => course.name).join(" + ")} – ${formatPrice(bundle.bundlePrice)}`)
    : [];
  const totals = discount > 0
    ? [`Subtotal: ${formatPrice(subtotal)}`, `${discountLabel}: -${formatPrice(discount)}`]
    : [];
  const message = [
    "Halo kak, saya mau daftar kelas berikut:",
    "",
    ...orderLines,
    ...bundleLines,
    "",
    ...totals,
    `*Total: ${formatPrice(total)}*`,
    "",
    "Mohon info selanjutnya, ya. Terima kasih!",
  ].join("\n");
  const checkoutUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

  function trackCheckout() {
    void import("@/lib/fpixel").then((pixel) => {
      pixel.track("InitiateCheckout", {
        num_items: items.length,
        value: total,
        currency: "IDR",
        content_ids: items.map((course) => course.id),
      });
    });
  }

  return (
    <>
      <button type="button" className="cart-toggle" aria-label={`Keranjang, ${items.length} kelas`} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <ShoppingBag size={19} strokeWidth={1.6} aria-hidden="true" />
        <span>Keranjang</span>
        <span className="cart-count" aria-live="polite">{items.length}</span>
      </button>

      <dialog ref={dialog} className="cart-drawer" aria-labelledby="cart-title" onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}>
        <div className="drawer-inner">
          <header className="drawer-header">
            <h2 id="cart-title">Keranjang</h2>
            <button type="button" className="icon-button" aria-label="Tutup keranjang" onClick={() => dialog.current?.close()}><X size={24} aria-hidden="true" /></button>
          </header>

          {items.length === 0 ? (
            <div className="cart-empty">
              <ShoppingBag size={32} strokeWidth={1.35} aria-hidden="true" />
              <p>Belum ada kelas di keranjang.</p>
              <Link href="/menu" className="button button-dark" onClick={() => dialog.current?.close()}>Lihat Pilihan Menu</Link>
            </div>
          ) : (
            <>
              <ul className="cart-items" aria-label="Kelas yang dipilih">
                {items.map((course) => (
                  <li key={course.id}>
                    <div><p>{course.name}</p><span>{formatPrice(course.price)}</span></div>
                    <button type="button" className="icon-button" aria-label={`Hapus ${course.name}`} onClick={() => removeItem(course.id)}><Trash2 size={18} aria-hidden="true" /></button>
                  </li>
                ))}
              </ul>

              <div className="cart-summary">
                <dl>
                  {discount > 0 && (
                    <>
                      <div><dt>Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
                      <div><dt>{discountLabel}</dt><dd>−{formatPrice(discount)}</dd></div>
                    </>
                  )}
                  <div className="cart-total"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
                </dl>
                <a className="button button-dark" href={checkoutUrl} onClick={trackCheckout}>Checkout via WhatsApp <ArrowUpRight size={18} aria-hidden="true" /></a>
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
