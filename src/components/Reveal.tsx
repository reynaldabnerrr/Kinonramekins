"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export default function Reveal({
  as = "div",
  className,
  children,
  ...rest
}: {
  as?: "div" | "section";
  className?: string;
  children: ReactNode;
  "aria-labelledby"?: string;
}) {
  const ref = useRef<HTMLDivElement & HTMLElement>(null);
  const [state, setState] = useState<"" | "ready" | "visible">("");

  useEffect(() => {
    const el = ref.current;
    if (
      !el ||
      window.matchMedia(
        "(max-width: 720px), (pointer: coarse), (prefers-reduced-motion: reduce)",
      ).matches ||
      !("IntersectionObserver" in window)
    ) {
      return;
    }

    let observer: IntersectionObserver | undefined;
    const frame = window.requestAnimationFrame(() => {
      const fold = window.innerHeight * 0.94;
      if (el.getBoundingClientRect().top <= fold) {
        setState("visible");
        return;
      }

      setState("ready");
      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          setState("visible");
          observer?.disconnect();
        },
        { threshold: 0.08, rootMargin: "0px 0px -4% 0px" },
      );
      observer.observe(el);
    });

    return () => {
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, []);

  const Tag = as;
  return (
    <Tag ref={ref} className={className} data-reveal={state} {...rest}>
      {children}
    </Tag>
  );
}
