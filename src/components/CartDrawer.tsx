"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Info,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { formatPrice as price } from "@/lib/catalog";
import {
  PROMO_DEADLINE_TEXT,
  PROMO_DISCOUNT_PERCENT,
  PROMO_MIN_SAVING,
  PROMO_MIN_SUBTOTAL,
  openPromoPopup,
} from "@/lib/promo";
import {
  trackBeginCheckout,
  trackViewCart,
  trackWhatsAppClick,
} from "@/lib/gtag";
import { useCart } from "./CartContext";
import TrackedCourseLink from "./TrackedCourseLink";
import type { CartCourse } from "@/types";

export default function CartDrawer() {
  const {
    items,
    courses,
    subtotal,
    total,
    discount,
    bundles,
    promo,
    add,
    upgradeBundle,
    remove,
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
  const [recentUpsellIds, setRecentUpsellIds] = useState<string[]>([]);
  const bundleSuggestions =
    hasBundleSelected && uniqueUpsells.length === 0
      ? courses
          .filter(
            (candidate) =>
              (!items.some((inCart) => inCart.id === candidate.id) ||
                recentUpsellIds.includes(candidate.id)) &&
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

  function handleSuggestionAdd(
    course: CartCourse,
    button: HTMLButtonElement,
  ) {
    if (items.some((item) => item.id === course.id)) return;
    setRecentUpsellIds((prev) =>
      prev.includes(course.id) ? prev : [...prev, course.id],
    );
    add(course, button);
    window.setTimeout(() => {
      setRecentUpsellIds((prev) => prev.filter((id) => id !== course.id));
    }, 1200);
  }

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (open) {
      if (!el.open) {
        delete el.dataset.state;
        el.showModal();
        if (prefersReducedMotion) {
          el.dataset.state = "open";
          return;
        }
        let raf1 = 0;
        let raf2 = 0;
        raf1 = window.requestAnimationFrame(() => {
          raf2 = window.requestAnimationFrame(() => {
            el.dataset.state = "open";
          });
        });
        return () => {
          window.cancelAnimationFrame(raf1);
          window.cancelAnimationFrame(raf2);
        };
      }
      el.dataset.state = "open";
      return;
    }

    if (!el.open) return;

    if (prefersReducedMotion || el.dataset.state !== "open") {
      delete el.dataset.state;
      el.close();
      return;
    }

    let finished = false;
    const finishClose = () => {
      if (finished) return;
      finished = true;
      el.removeEventListener("transitionend", handleTransitionEnd);
      window.clearTimeout(fallbackTimer);
      delete el.dataset.state;
      if (el.open) el.close();
    };
    const handleTransitionEnd = (event: TransitionEvent) => {
      if (event.target === el && event.propertyName === "transform") {
        finishClose();
      }
    };

    el.dataset.state = "closing";
    el.addEventListener("transitionend", handleTransitionEnd);
    const fallbackTimer = window.setTimeout(finishClose, 420);

    return () => {
      finished = true;
      el.removeEventListener("transitionend", handleTransitionEnd);
      window.clearTimeout(fallbackTimer);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      if (!wasOpenRef.current) {
        wasOpenRef.current = true;
        if (cartBody.current) cartBody.current.scrollTop = 0;
        trackViewCart(items, total);
      }
    } else {
      wasOpenRef.current = false;
    }
  }, [open, items, total]);
  const hasAnyDiscount = discount > 0 || promo.discount > 0;
  const totalSaving = discount + promo.discount;
  const excludedIdSet = new Set(promo.excludedIds);
  const excludedBundleSaving = bundles
    .filter((b) => excludedIdSet.has(b.courses[0].id))
    .reduce((sum, b) => sum + b.saving, 0);
  const promoWaLabel = promo.hasExcludedBundle
    ? `Promo ${PROMO_DISCOUNT_PERCENT}% (min. ${price(PROMO_MIN_SUBTOTAL)}, di luar bundle Matilda + London)`
    : `Promo ${PROMO_DISCOUNT_PERCENT}% (min. ${price(PROMO_MIN_SUBTOTAL)})`;
  const title = "Keranjang";
  const message = [
    "Halo Kinonramekins, saya mau daftar menu berikut:",
    "",
    ...items.map((c, i) => i + 1 + ". " + c.name + " — " + price(c.price)),
    "",
    ...bundles.map((b) => b.label + " — " + price(b.bundlePrice)),
    ...(hasAnyDiscount
      ? [
          "Subtotal " + price(subtotal),
          ...bundles.map(
            (b) => "Potongan bundle (" + b.label + ") −" + price(b.saving),
          ),
          ...(promo.discount > 0
            ? [promoWaLabel + " −" + price(promo.discount)]
            : []),
        ]
      : []),
    "*Total " + price(total) + "*",
    "",
    "Boleh info cara bayar dan akses materinya ya? Terima kasih!",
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
        id="cart-toggle"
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
        onCancel={(e) => {
          e.preventDefault();
          setOpen(false);
        }}
        onClose={() => {
          if (dialog.current) delete dialog.current.dataset.state;
          setOpen(false);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(false);
        }}
      >
        <div className="drawer-inner">
          <header className="drawer-header">
            <div className="cart-heading">
              <h2 id="cart-title">{title}</h2>
              <span aria-live="polite">{items.length} menu</span>
            </div>
            <button
              className="icon-button"
              aria-label="Tutup"
              onClick={() => setOpen(false)}
            >
              <X />
            </button>
          </header>
          {!items.length ? (
            <div className="cart-body cart-empty-body">
              <div className="cart-empty">
                {promo.active && (
                  <div className="cart-empty-promo-card">
                    <div className="cart-empty-promo-top">
                      <span className="cart-promo-badge">
                        <Tag size={12} aria-hidden="true" />
                        Promo {PROMO_DISCOUNT_PERCENT}%
                      </span>
                      <span className="cart-promo-deadline">
                        s/d {PROMO_DEADLINE_TEXT}
                      </span>
                    </div>
                    <p>
                      Min. transaksi{" "}
                      <strong>{price(PROMO_MIN_SUBTOTAL)}</strong> · hemat mulai{" "}
                      <strong>{price(PROMO_MIN_SAVING)}</strong> otomatis di
                      keranjang.
                    </p>
                    <small>
                      Tidak termasuk bundle Matilda + London (tidak double
                      diskon).{" "}
                      <button
                        type="button"
                        className="promo-inline-link"
                        onClick={() => {
                          setOpen(false);
                          openPromoPopup();
                        }}
                      >
                        Detail S&amp;K
                      </button>
                    </small>
                  </div>
                )}
                <span className="cart-empty-eyebrow">Dapurmu sudah siap?</span>
                <h3>Ayo, mulai bake di rumahmu hari ini.</h3>
                <p>
                  Pilih kelas video dan resep favoritmu—dari kue kering sampai
                  kue lapis—lalu ikuti panduannya sesuai waktumu.
                </p>
                <Link
                  href="/menu"
                  className="button"
                  onClick={() => setOpen(false)}
                >
                  Pilih kelas &amp; resep
                  <ArrowUpRight size={18} aria-hidden="true" />
                </Link>
                <Link
                  href="/menu?kategori=best-seller"
                  className="link"
                  onClick={() => setOpen(false)}
                >
                  Lihat menu favorit
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="cart-body" ref={cartBody}>
                {promo.active && (
                  <div
                    className={
                      promo.qualified
                        ? "cart-promo cart-promo-active"
                        : "cart-promo"
                    }
                    role="status"
                    aria-live="polite"
                  >
                    <div className="cart-promo-head">
                      <span className="cart-promo-badge">
                        {promo.qualified ? (
                          <CheckCircle2 size={12} aria-hidden="true" />
                        ) : (
                          <Tag size={12} aria-hidden="true" />
                        )}
                        {promo.qualified
                          ? `Promo ${PROMO_DISCOUNT_PERCENT}% aktif`
                          : `Promo ${PROMO_DISCOUNT_PERCENT}%`}
                      </span>
                      <span className="cart-promo-deadline">
                        s/d {PROMO_DEADLINE_TEXT}
                      </span>
                    </div>
                    <p className="cart-promo-copy">
                      {promo.qualified ? (
                        <>
                          Potongan {PROMO_DISCOUNT_PERCENT}% sudah terpasang ·
                          hemat <strong>−{price(promo.discount)}</strong>
                        </>
                      ) : promo.hasExcludedBundle &&
                        promo.eligibleSubtotal === 0 ? (
                        <>
                          Bundle Matilda + London sudah hemat{" "}
                          {price(excludedBundleSaving)}. Tambah menu lain min.{" "}
                          <strong>{price(PROMO_MIN_SUBTOTAL)}</strong> untuk
                          promo {PROMO_DISCOUNT_PERCENT}%.
                        </>
                      ) : (
                        <>
                          Tambah <strong>{price(promo.remaining)}</strong> lagi
                          untuk buka potongan {PROMO_DISCOUNT_PERCENT}% (hemat
                          mulai <strong>{price(PROMO_MIN_SAVING)}</strong>).
                        </>
                      )}
                    </p>
                    <div className="cart-promo-meter">
                      <div className="cart-promo-track" aria-hidden="true">
                        <span
                          className="cart-promo-fill"
                          style={{ width: `${promo.progress}%` }}
                        />
                      </div>
                      <div className="cart-promo-scale" aria-hidden="true">
                        <span>{price(promo.eligibleSubtotal)}</span>
                        <span>Target {price(PROMO_MIN_SUBTOTAL)}</span>
                      </div>
                    </div>
                    {promo.hasExcludedBundle && (
                      <p className="cart-promo-note">
                        <Info size={13} aria-hidden="true" />
                        <span>
                          {promo.qualified
                            ? `Dihitung dari menu di luar bundle Matilda + London (${price(promo.eligibleSubtotal)}) — tidak double diskon.`
                            : "Bundle Matilda + London tidak masuk hitungan promo 15% (tidak double diskon)."}
                        </span>
                      </p>
                    )}
                  </div>
                )}
                <ul className="cart-items" aria-label="Isi keranjang">
                  {items.map((c) => {
                    const isExcludedItem =
                      promo.active && excludedIdSet.has(c.id);
                    return (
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
                          <div className="cart-item-price-row">
                            <span>{price(c.price)}</span>
                            {isExcludedItem && (
                              <span className="cart-item-exclusion">
                                Bundle · non-promo
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          className="icon-button"
                          aria-label={"Hapus " + c.name}
                          onClick={() => remove(c.id)}
                        >
                          <Trash2 size={18} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {hasAnyDiscount && (
                  <dl className="cart-discounts">
                    <div>
                      <dt>Subtotal</dt>
                      <dd>{price(subtotal)}</dd>
                    </div>
                    {bundles.map((b) => (
                      <div key={b.courses[0].id}>
                        <dt>Potongan bundle · {b.label}</dt>
                        <dd>−{price(b.saving)}</dd>
                      </div>
                    ))}
                    {promo.discount > 0 && (
                      <div className="cart-discount-promo">
                        <dt>
                          Promo 15%{" "}
                          {promo.hasExcludedBundle
                            ? "(di luar bundle)"
                            : `(min. ${price(PROMO_MIN_SUBTOTAL)})`}
                        </dt>
                        <dd>−{price(promo.discount)}</dd>
                      </div>
                    )}
                  </dl>
                )}
                {(uniqueUpsells.length > 0 ||
                  cookieBundleUpgrade ||
                  bundleSuggestions.length > 0) && (
                  <details className="cart-recommendations">
                    <summary>
                      Penawaran bundle &amp; saran menu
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
                              {`Tambah ${partner.name} untuk harga bundle ${price(bundlePrice)} (hemat ${price(saving)})`}
                            </p>
                          </div>
                          <button
                            type="button"
                            className="cart-upsell-add"
                            onClick={(event) =>
                              add(partner, event.currentTarget)
                            }
                          >
                            <Plus size={15} aria-hidden="true" />
                            <span>Tambah</span>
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
                              {`Upgrade ke bundle ${cookieBundleUpgrade.name} (${price(cookieBundleUpgrade.price)} · +${price(cookieBundleUpgrade.price - singleCookieBars.price)} dapat 2 menu)`}
                            </p>
                          </div>
                          <button
                            type="button"
                            className="cart-upsell-add"
                            onClick={(event) =>
                              upgradeBundle(
                                "34",
                                cookieBundleUpgrade,
                                event.currentTarget,
                              )
                            }
                          >
                            <Plus size={15} aria-hidden="true" />
                            <span>Upgrade</span>
                          </button>
                        </div>
                      )}
                      {bundleSuggestions.length > 0 && (
                        <>
                          <span className="cart-upsell-label">
                            Pelengkap bundle kamu
                          </span>
                          {bundleSuggestions.map((suggested) => {
                            const isAdded = items.some(
                              (inCart) => inCart.id === suggested.id,
                            );
                            return (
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
                                  disabled={isAdded}
                                  onClick={(event) =>
                                    handleSuggestionAdd(
                                      suggested,
                                      event.currentTarget,
                                    )
                                  }
                                >
                                  {isAdded ? (
                                    <>
                                      <Check size={15} aria-hidden="true" />
                                      <span>Ditambahkan</span>
                                    </>
                                  ) : (
                                    <>
                                      <Plus size={15} aria-hidden="true" />
                                      <span>Tambah</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            );
                          })}
                        </>
                      )}
                    </div>
                  </details>
                )}
              </div>
              <div className="cart-summary">
                <dl className="cart-total">
                  <dt>
                    Total
                    {hasAnyDiscount && (
                      <span className="cart-saving-pill">
                        Hemat {price(totalSaving)}
                      </span>
                    )}
                  </dt>
                  <dd>
                    {hasAnyDiscount && (
                      <s className="cart-total-strike">{price(subtotal)}</s>
                    )}
                    <span>{price(total)}</span>
                  </dd>
                </dl>
                <button
                  type="button"
                  className="button"
                  onClick={() => void handleCheckout()}
                >
                  Pesan lewat WhatsApp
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
