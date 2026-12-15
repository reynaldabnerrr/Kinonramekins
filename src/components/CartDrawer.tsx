"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, ShoppingBag, Trash2, X } from "lucide-react";
import { formatPrice as price } from "@/lib/catalog";
import { useCart } from "./CartContext";

export default function CartDrawer() {
  const {
    items,
    subtotal,
    total,
    discount,
    bundles,
    remove,
    en,
    whatsapp,
    open,
    setOpen,
  } = useCart();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  }, [open]);
  const title = en ? "Cart" : "Keranjang";
  const message = [
    en
      ? "Hi Kinonramekins! I’d like to order the following."
      : "Halo Kinonramekins, saya mau pesan menu berikut.",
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
      : "Boleh minta info cara bayar dan akses materinya? Terima kasih!",
  ].join("\n");
  return (
    <>
      <button
        className="cart-toggle"
        aria-haspopup="dialog"
        aria-label={title + " (" + items.length + ")"}
        onClick={() => setOpen(true)}
      >
        <ShoppingBag size={18} />
        <span>{title}</span> ({items.length})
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
              <Image
                className="cart-empty-photo"
                src="/bakes/21.webp"
                alt=""
                width={128}
                height={128}
              />
              <p>{en ? "Your cart is empty." : "Keranjangmu masih kosong."}</p>
              <Link
                href="/menu"
                className="button"
                onClick={() => setOpen(false)}
              >
                {en ? "Browse the menu" : "Lihat pilihan menu"}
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
                            {en ? "Bundle savings" : "Hemat paket"} · {b.label}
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
                    : "Periksa dan kirim pesananmu di WhatsApp."}
                </p>
                <a
                  className="button"
                  href={
                    "https://wa.me/" +
                    whatsapp.replace(/\D/g, "") +
                    "?text=" +
                    encodeURIComponent(message)
                  }
                  onClick={() =>
                    void import("@/lib/fpixel").then((p) =>
                      p.track("InitiateCheckout", {
                        num_items: items.length,
                        value: total,
                        currency: "IDR",
                      }),
                    )
                  }
                >
                  {en ? "Order on WhatsApp" : "Pesan lewat WhatsApp"}
                  <ArrowUpRight size={18} />
                </a>
                <button
                  className="cart-continue"
                  onClick={() => setOpen(false)}
                >
                  {en ? "Keep browsing" : "Lanjut pilih menu"}
                </button>
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
