"use client";
import {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { getAppliedBundles } from "@/lib/bundle";
import { calculatePromo } from "@/lib/promo";
import type { CartCourse, Course } from "@/types";
import { trackAddToCart, trackRemoveFromCart } from "@/lib/gtag";

const key = "kinon-cart-v1";
let fallback: string | null = null;
function subscribeClock(fn: () => void) {
  const timer = window.setInterval(fn, 30_000);
  return () => window.clearInterval(timer);
}
function clockSnapshot() {
  return Math.floor(Date.now() / 30_000) * 30_000;
}
function clockServerSnapshot() {
  return null;
}
function snapshot() {
  try {
    return fallback ?? localStorage.getItem(key) ?? "[]";
  } catch {
    return fallback ?? "[]";
  }
}
function subscribe(fn: () => void) {
  window.addEventListener("storage", fn);
  window.addEventListener("cart-change", fn);
  return () => {
    window.removeEventListener("storage", fn);
    window.removeEventListener("cart-change", fn);
  };
}
function save(items: CartCourse[]) {
  const data = JSON.stringify(items.map((c) => c.id));
  try {
    localStorage.setItem(key, data);
    fallback = null;
  } catch {
    fallback = data;
  }
  window.dispatchEvent(new Event("cart-change"));
}
function read(data: string): string[] {
  try {
    const ids = JSON.parse(data);
    return Array.isArray(ids) ? Array.from(new Set<string>(ids)) : [];
  } catch {
    return [];
  }
}
function animateToCart(source?: HTMLButtonElement) {
  const target = document.getElementById("cart-toggle");
  if (
    !source ||
    !target ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;

  const start = source.getBoundingClientRect();
  const end = target.getBoundingClientRect();
  const x = start.left + start.width / 2;
  const y = start.top + start.height / 2;
  const dx = end.left + end.width / 2 - x;
  // When the header is above the viewport, fly just past its top edge.
  const dy = Math.max(-16, end.top + end.height / 2) - y;
  const marker = document.createElement("span");
  marker.className = "cart-flight";
  marker.textContent = "✓";
  marker.setAttribute("aria-hidden", "true");
  marker.style.left = x + "px";
  marker.style.top = y + "px";
  document.body.append(marker);
  const flight = marker.animate(
    [
      { transform: "translate(0, 0) scale(.8)" },
      {
        transform: `translate(${dx * 0.45}px, ${dy * 0.55 - 20}px) scale(1)`,
        offset: 0.45,
      },
      { transform: `translate(${dx}px, ${dy}px) scale(.45)`, opacity: 0 },
    ],
    { duration: 540, easing: "ease-in-out" },
  );
  flight.onfinish = flight.oncancel = () => marker.remove();
}
function useCartState(courses: CartCourse[], whatsapp: string) {
  const saved = useSyncExternalStore(subscribe, snapshot, () => "[]");
  const promoNow = useSyncExternalStore(
    subscribeClock,
    clockSnapshot,
    clockServerSnapshot,
  );
  const items = read(saved).flatMap(
    (id) => courses.find((c) => c.id === id) ?? [],
  );
  const subtotal = items.reduce((a, c) => a + c.price, 0);
  const bundles = getAppliedBundles(items as Course[]);
  const discount = bundles.reduce((a, b) => a + b.saving, 0);
  const promo = calculatePromo(items as Course[], bundles, promoNow);
  const promoDiscount = promo.discount;
  const [open, setOpen] = useState(false);
  function add(course: CartCourse, source?: HTMLButtonElement) {
    if (!items.some((i) => i.id === course.id)) {
      save([...items, course]);
      animateToCart(source);
      trackAddToCart([course], course.price);
      void import("@/lib/fpixel").then((p) =>
        p.track("AddToCart", {
          content_name: course.name,
          value: course.price,
          currency: "IDR",
        }),
      );
    }
  }
  function addBundle(
    first: CartCourse,
    second: CartCourse,
    source: HTMLButtonElement,
  ) {
    const missing = [first, second].filter(
      (course) => !items.some((i) => i.id === course.id),
    );
    if (missing.length) {
      save([...items, ...missing]);
      animateToCart(source);
      const addedValue = missing.reduce((sum, c) => sum + c.price, 0);
      trackAddToCart(missing, addedValue);
      void import("@/lib/fpixel").then((p) =>
        p.track("AddToCart", {
          content_name: missing.map((c) => c.name).join(" + "),
          value: addedValue,
          currency: "IDR",
        }),
      );
    }
  }
  function remove(id: string) {
    const removed = items.find((c) => c.id === id);
    save(items.filter((c) => c.id !== id));
    if (removed) trackRemoveFromCart(removed);
  }
  function upgradeBundle(
    fromId: string,
    bundleCourse: CartCourse,
    source?: HTMLButtonElement,
  ) {
    const withoutSingle = items.filter((c) => c.id !== fromId);
    const alreadyInCart = withoutSingle.some((c) => c.id === bundleCourse.id);
    if (!alreadyInCart || withoutSingle.length !== items.length) {
      save(alreadyInCart ? withoutSingle : [...withoutSingle, bundleCourse]);
    }
    if (!alreadyInCart) {
      animateToCart(source);
      trackAddToCart([bundleCourse], bundleCourse.price);
      void import("@/lib/fpixel").then((p) =>
        p.track("AddToCart", {
          content_name: bundleCourse.name,
          value: bundleCourse.price,
          currency: "IDR",
        }),
      );
    }
  }
  return {
    whatsapp,
    courses,
    items,
    subtotal,
    discount,
    bundles,
    promo,
    promoDiscount,
    promoNow,
    total: subtotal - discount - promoDiscount,
    open,
    setOpen,
    add,
    addBundle,
    upgradeBundle,
    remove,
  };
}
const Cart = createContext<ReturnType<typeof useCartState> | null>(null);
export function CartProvider({
  children,
  courses,
  whatsapp,
}: {
  children: ReactNode;
  courses: CartCourse[];
  whatsapp: string;
}) {
  const state = useCartState(courses, whatsapp);
  return <Cart.Provider value={state}>{children}</Cart.Provider>;
}
export function useCart() {
  const cart = useContext(Cart);
  if (!cart) throw Error("Missing cart provider");
  return cart;
}
