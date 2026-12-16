"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { formatPrice as price } from "@/lib/catalog";
import {
  trackBeginCheckout,
  trackViewCart,
  trackWhatsAppClick,
} from "@/lib/gtag";
import { useCart } from "./CartContext";

export default function CartDrawer() {
  const {
    items,
    courses,
    subtotal,
    total,
    discount,
    bundles,
    add,
    remove,
    en,
    whatsapp,
    open,
    setOpen,
  } = useCart();
  const upsells = items.flatMap((item) => {
    const deal = item.bundleWith;
    if (!deal || items.some((other) => other.id === deal.courseId)) return [];
    const partner = courses.find((c) => c.id === deal.courseId);
    if (!partner) return [];
    const saving = item.price + partner.price - deal.bundlePrice;
    return saving > 0
      ? [{ partner, bundlePrice: deal.bundlePrice, saving }]
      : [];
  });
  const uniqueUpsells = upsells.filter(
    (entry, index, list) =>
      list.findIndex((other) => other.partner.id === entry.partner.id) ===
      index,
  );
  const emptyPhoto =
    courses.find((c) => c.id === "3")?.gallery[1] ??
    courses.find((c) => c.id === "3")?.gallery[0] ??
    courses[0]?.gallery[0];
  const dialog = useRef<HTMLDialogElement>(null);
  const wasOpenRef = useRef(false);
  const checkingOutRef = useRef(false);

  useEffect(() => {
    if (open) {
      if (!dialog.current?.open) dialog.current?.showModal();
      if (!wasOpenRef.current) {
        wasOpenRef.current = true;
        trackViewCart(items, total);
      }
    } else {
      if (dialog.current?.open) dialog.current?.close();
      wasOpenRef.current = false;
    }
  }, [open, items, total]);
  const title = en ? "Cart" : "Keranjang";
  const message = [
    en
      ? "Hi Kinonramekins! I’d like to order the following."
      : "Halo Kinonramekins, saya mau daftar menu berikut:",
    "",
    ...items.map((c, i) => i + 1 + ". " + c.name + " — " + price(c.price)),
    "",
    ...bundles.map((b) => b.label + " — " + price(b.bundlePrice)),
    ...(discount
      ? [
          "Subtotal " + price(subtotal),
          (en ? "Bundle discount" : "Potongan paket") + " −" + price(discount),
        ]
      : []),
    "*Total " + price(total) + "*",
    "",
    en
      ? "How can I pay and access the materials? Thank you!"
      : "Boleh info cara bayar dan akses materinya ya? Terima kasih!",
  ].join("\n");
  const checkoutUrl =
    "https://wa.me/" +
    whatsapp.replace(/\D/g, "") +
    "?text=" +
    encodeURIComponent(message);

  async function handleCheckout() {
    if (checkingOutRef.current) return;
    checkingOutRef.current = true;

    trackBeginCheckout(items, total, bundles);
    trackWhatsAppClick({
      placement: "cart_checkout",
      value: total,
      currency: "IDR",
      itemCount: items.length,
      hasBundle: bundles.length > 0,
    });

    const pixelPromise = import("@/lib/fpixel")
      .then((p) =>
        p.track("InitiateCheckout", {
          num_items: items.length,
          value: total,
          currency: "IDR",
        }),
      )
      .catch(() => {});

    await Promise.race([
      pixelPromise,
      new Promise<void>((resolve) => {
        window.setTimeout(resolve, 120);
      }),
    ]);

    window.setTimeout(() => {
      checkingOutRef.current = false;
    }, 1000);

    window.location.assign(checkoutUrl);
  }

  return (
    <>
      <button
        className="cart-toggle"
        aria-haspopup="dialog"
        aria-label={title + " (" + items.length + ")"}
        onClick={() => setOpen(true)}
      >
        <ShoppingBag size={18} />
        {items.length > 0 && <span className="cart-quantity">{items.length}</span>}
      </button>
      <dialog
        ref={dialog}
        className="cart-drawer"
        aria-labelledby="cart-title"
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(false);
        }}
      >
        <div className="drawer-inner">
          <header className="drawer-header">
            <div className="cart-heading">
              <h2 id="cart-title">{title}</h2>
              <span aria-live="polite">
                {items.length}{" "}
                {en ? (items.length === 1 ? "item" : "items") : "menu"}
              </span>
            </div>
            <button
              className="icon-button"
              aria-label={en ? "Close" : "Tutup"}
              onClick={() => setOpen(false)}
            >
              <X />
            </button>
          </header>
          {!items.length ? (
            <div className="cart-empty">
              {emptyPhoto && (
                <Image
                  className="cart-empty-photo"
                  src={emptyPhoto}
                  alt=""
                  width={128}
                  height={128}
                />
              )}
              <p>{en ? "Your cart is empty." : "Keranjangmu masih kosong nih."}</p>
              <Link
                href="/menu"
                className="button"
                onClick={() => setOpen(false)}
              >
                {en ? "Browse the menu" : "Lihat menu"}
              </Link>
            </div>
          ) : (
            <>
              <ul className="cart-items">
                {items.map((c) => (
                  <li key={c.id}>
                    <Image
                      className="cart-photo"
                      src={c.gallery[0]}
                      alt=""
                      width={84}
                      height={96}
                    />
                    <div className="cart-item-copy">
                      <small>{c.category}</small>
                      <p>{c.name}</p>
                      <span>{price(c.price)}</span>
                    </div>
                    <button
                      className="icon-button"
                      aria-label={(en ? "Remove " : "Hapus ") + c.name}
                      onClick={() => remove(c.id)}
                    >
                      <Trash2 size={18} />
                    </button>
                  </li>
                ))}
              </ul>
              {uniqueUpsells.length > 0 && (
                <div className="cart-upsells">
                  {uniqueUpsells.map(({ partner, bundlePrice, saving }) => (
                    <div key={partner.id} className="cart-upsell">
                      <Image
                        className="cart-upsell-photo"
                        src={partner.gallery[0]}
                        alt=""
                        width={48}
                        height={54}
                      />
                      <div className="cart-upsell-copy">
                        <p>
                          {en
                            ? `Pair with ${partner.name} for ${price(bundlePrice)} total (save ${price(saving)})`
                            : `Tambah ${partner.name} jadi ${price(bundlePrice)} berdua (potongan ${price(saving)})`}
                        </p>
                      </div>
                      <button
                        type="button"
                        className="cart-upsell-add"
                        onClick={() => add(partner)}
                      >
                        <Plus size={15} aria-hidden="true" />
                        <span>{en ? "Add" : "Tambah"}</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div className="cart-summary">
                <dl>
                  {discount > 0 && (
                    <>
                      <div>
                        <dt>Subtotal</dt>
                        <dd>{price(subtotal)}</dd>
                      </div>
                      {bundles.map((b) => (
                        <div key={b.courses[0].id}>
                          <dt>
                            {en ? "Bundle discount" : "Potongan paket"} · {b.label}
                          </dt>
                          <dd>−{price(b.saving)}</dd>
                        </div>
                      ))}
                    </>
                  )}
                  <div className="cart-total">
                    <dt>Total</dt>
                    <dd>{price(total)}</dd>
                  </div>
                </dl>
                <p className="checkout-note">
                  {en
                    ? "Review and send your order in WhatsApp."
                    : "Tinggal cek lagi, lalu kirim pesananmu ke WhatsApp."}
                </p>
                <button
                  type="button"
                  className="button"
                  onClick={() => void handleCheckout()}
                >
                  {en ? "Order on WhatsApp" : "Checkout lewat WhatsApp"}
                  <ArrowUpRight size={18} />
                </button>
                <button
                  className="cart-continue"
                  onClick={() => setOpen(false)}
                >
                  {en ? "Keep browsing" : "Tambah menu lain"}
                </button>
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
