"use client";
import {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { getAppliedBundles } from "@/lib/bundle";
import type { CartCourse, Course } from "@/types";
import { trackAddToCart, trackRemoveFromCart } from "@/lib/gtag";

const key = "kinon-cart-v1";
let fallback: string | null = null;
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
function useCartState(courses: CartCourse[], en: boolean, whatsapp: string) {
  const saved = useSyncExternalStore(subscribe, snapshot, () => "[]");
  const items = read(saved).flatMap(
    (id) => courses.find((c) => c.id === id) ?? [],
  );
  const subtotal = items.reduce((a, c) => a + c.price, 0);
  const bundles = getAppliedBundles(items as Course[]);
  const discount = bundles.reduce((a, b) => a + b.saving, 0);
  const [open, setOpen] = useState(false);
  function add(course: CartCourse) {
    if (!items.some((i) => i.id === course.id)) {
      save([...items, course]);
      trackAddToCart([course], course.price);
      void import("@/lib/fpixel").then((p) =>
        p.track("AddToCart", {
          content_name: course.name,
          value: course.price,
          currency: "IDR",
        }),
      );
    }
    setOpen(true);
  }
  function addBundle(first: CartCourse, second: CartCourse) {
    const missing = [first, second].filter(
      (course) => !items.some((i) => i.id === course.id),
    );
    if (missing.length) {
      save([...items, ...missing]);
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
    setOpen(true);
  }
  function remove(id: string) {
    const removed = items.find((c) => c.id === id);
    save(items.filter((c) => c.id !== id));
    if (removed) trackRemoveFromCart(removed);
  }
  function upgradeBundle(fromId: string, bundleCourse: CartCourse) {
    const withoutSingle = items.filter((c) => c.id !== fromId);
    const alreadyInCart = withoutSingle.some((c) => c.id === bundleCourse.id);
    if (!alreadyInCart || withoutSingle.length !== items.length) {
      save(alreadyInCart ? withoutSingle : [...withoutSingle, bundleCourse]);
    }
    if (!alreadyInCart) {
      trackAddToCart([bundleCourse], bundleCourse.price);
      void import("@/lib/fpixel").then((p) =>
        p.track("AddToCart", {
          content_name: bundleCourse.name,
          value: bundleCourse.price,
          currency: "IDR",
        }),
      );
    }
    setOpen(true);
  }
  return {
    en,
    whatsapp,
    courses,
    items,
    subtotal,
    discount,
    bundles,
    total: subtotal - discount,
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
  en,
  whatsapp,
}: {
  children: ReactNode;
  courses: CartCourse[];
  en: boolean;
  whatsapp: string;
}) {
  const state = useCartState(courses, en, whatsapp);
  return <Cart.Provider value={state}>{children}</Cart.Provider>;
}
export function useCart() {
  const cart = useContext(Cart);
  if (!cart) throw Error("Missing cart provider");
  return cart;
}
