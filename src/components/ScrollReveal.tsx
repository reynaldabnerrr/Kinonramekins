"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      return;
    }

    const targets = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    );
    if (!targets.length) return;

    const fold = window.innerHeight * 0.94;
    const pending: HTMLElement[] = [];

    for (const el of targets) {
      if (el.dataset.reveal === "visible") continue;
      if (el.getBoundingClientRect().top <= fold) {
        el.dataset.reveal = "visible";
      } else {
        el.dataset.reveal = "ready";
        pending.push(el);
      }
    }

    if (!pending.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const target = entry.target as HTMLElement;
          target.dataset.reveal = "visible";
          observer.unobserve(target);
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -4% 0px" },
    );

    for (const el of pending) observer.observe(el);
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
