"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  ChevronDown,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { formatPrice as price } from "@/lib/catalog";
import {
  trackBeginCheckout,
  trackViewCart,
  trackWhatsAppClick,
} from "@/lib/gtag";
import { useCart } from "./CartContext";
import TrackedCourseLink from "./TrackedCourseLink";

export default function CartDrawer() {
  const {
    items,
    courses,
    subtotal,
    total,
    discount,
    bundles,
    add,
    upgradeBundle,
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
  const singleCookieBars = items.find((item) => item.id === "34");
  const cookieBundleUpgrade =
    singleCookieBars && !items.some((item) => item.id === "26")
      ? courses.find((c) => c.id === "26")
      : undefined;
  const hasBundleSelected =
    bundles.length > 0 ||
    items.some(
      (item) => item.id === "26" || /^bundle/i.test(item.badge?.trim() ?? ""),
    );
  const bundleSuggestions =
    hasBundleSelected && uniqueUpsells.length === 0
      ? courses
          .filter(
            (candidate) =>
              !items.some((inCart) => inCart.id === candidate.id) &&
              !(
                items.some((inCart) => inCart.id === "26") &&
                candidate.id === "34"
              ),
          )
          .sort((a, b) => {
            const aBest =
              a.badge?.trim().toLowerCase() === "best seller" ? 0 : 1;
            const bBest =
              b.badge?.trim().toLowerCase() === "best seller" ? 0 : 1;
            return aBest - bBest;
          })
          .slice(0, 2)
      : [];
  const dialog = useRef<HTMLDialogElement>(null);
  const cartBody = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);
  const checkingOutRef = useRef(false);

  useEffect(() => {
    if (open) {
      if (!dialog.current?.open) dialog.current?.showModal();
      if (!wasOpenRef.current) {
        wasOpenRef.current = true;
        if (cartBody.current) cartBody.current.scrollTop = 0;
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

    trackBeginCheckout(items, total, bundles, { beacon: true });
    trackWhatsAppClick({
      placement: "cart_checkout",
      value: total,
      currency: "IDR",
      itemCount: items.length,
      hasBundle: bundles.length > 0,
      courses: items,
      beacon: true,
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
        {items.length > 0 && (
          <span className="cart-quantity">{items.length}</span>
        )}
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
            <div className="cart-body cart-empty-body">
              <div className="cart-empty">
                <span className="cart-empty-eyebrow">
                  {en ? "Oven’s waiting" : "Dapurmu sudah siap?"}
                </span>
                <h3>
                  {en
                    ? "Ready to bake something warm at home?"
                    : "Ayo, mulai bake di rumahmu hari ini."}
                </h3>
                <p>
                  {en
                    ? "Pick your favourite video classes and recipes—from gooey cookies to layer cakes—and bake on your own schedule."
                    : "Pilih kelas video & resep favoritmu—dari cookies lumer sampai layer cake—lalu ikuti panduannya sesuai waktumu."}
                </p>
                <Link
                  href="/menu"
                  className="button"
                  onClick={() => setOpen(false)}
                >
                  {en ? "Explore the menu" : "Pilih kelas & resep"}
                  <ArrowUpRight size={18} aria-hidden="true" />
                </Link>
                <Link
                  href="/menu?kategori=best-seller"
                  className="link"
                  onClick={() => setOpen(false)}
                >
                  {en ? "See crowd favorites" : "Lihat menu favorit"}
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="cart-body" ref={cartBody}>
                <ul
                  className="cart-items"
                  aria-label={en ? "Items in your cart" : "Isi keranjang"}
                >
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
                {discount > 0 && (
                  <dl className="cart-discounts">
                    <div>
                      <dt>Subtotal</dt>
                      <dd>{price(subtotal)}</dd>
                    </div>
                    {bundles.map((b) => (
                      <div key={b.courses[0].id}>
                        <dt>
                          {en ? "Bundle discount" : "Potongan paket"} ·{" "}
                          {b.label}
                        </dt>
                        <dd>−{price(b.saving)}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {(uniqueUpsells.length > 0 ||
                  cookieBundleUpgrade ||
                  bundleSuggestions.length > 0) && (
                  <details className="cart-recommendations">
                    <summary>
                      {en
                        ? "Bundle offers & suggestions"
                        : "Tawaran paket & saran menu"}
                      <ChevronDown size={17} aria-hidden="true" />
                    </summary>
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
                      {cookieBundleUpgrade && singleCookieBars && (
                        <div className="cart-upsell">
                          <Image
                            className="cart-upsell-photo"
                            src={cookieBundleUpgrade.gallery[0]}
                            alt=""
                            width={48}
                            height={54}
                          />
                          <div className="cart-upsell-copy">
                            <p>
                              {en
                                ? `Switch to ${cookieBundleUpgrade.name} for ${price(cookieBundleUpgrade.price)} (+${price(cookieBundleUpgrade.price - singleCookieBars.price)} for 2 menus)`
                                : `Ambil sekalian paket ${cookieBundleUpgrade.name} jadi ${price(cookieBundleUpgrade.price)} (+${price(cookieBundleUpgrade.price - singleCookieBars.price)} dapat 2 menu)`}
                            </p>
                          </div>
                          <button
                            type="button"
                            className="cart-upsell-add"
                            onClick={() =>
                              upgradeBundle("34", cookieBundleUpgrade)
                            }
                          >
                            <Plus size={15} aria-hidden="true" />
                            <span>{en ? "Switch" : "Paket"}</span>
                          </button>
                        </div>
                      )}
                      {bundleSuggestions.length > 0 && (
                        <>
                          <span className="cart-upsell-label">
                            {en
                              ? "Suggested with your bundle"
                              : "Saran pelengkap paketmu"}
                          </span>
                          {bundleSuggestions.map((suggested) => (
                            <div key={suggested.id} className="cart-upsell">
                              <Image
                                className="cart-upsell-photo"
                                src={suggested.gallery[0]}
                                alt=""
                                width={48}
                                height={54}
                              />
                              <div className="cart-upsell-copy">
                                <p>
                                  <TrackedCourseLink
                                    course={suggested}
                                    listId="cart_bundle_suggestions"
                                    listName="Cart Bundle Suggestions"
                                    className="cart-upsell-link"
                                    onClick={() => setOpen(false)}
                                  >
                                    {suggested.name}
                                  </TrackedCourseLink>
                                  {" · "}
                                  <span>{price(suggested.price)}</span>
                                </p>
                              </div>
                              <button
                                type="button"
                                className="cart-upsell-add"
                                onClick={() => add(suggested)}
                              >
                                <Plus size={15} aria-hidden="true" />
                                <span>{en ? "Add" : "Tambah"}</span>
                              </button>
                            </div>
                          ))}
                        </>
                      )}
                    </div>
                  </details>
                )}
              </div>
              <div className="cart-summary">
                <dl className="cart-total">
                  <dt>Total</dt>
                  <dd>{price(total)}</dd>
                </dl>
                <button
                  type="button"
                  className="button"
                  onClick={() => void handleCheckout()}
                >
                  {en ? "Order on WhatsApp" : "Checkout lewat WhatsApp"}
                  <ArrowUpRight size={18} />
                </button>
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
