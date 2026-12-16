"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import { Plus } from "lucide-react";
import type { Site } from "@/lib/site";

function FAQItem({ title, text }: { title: string; text: string }) {
  const animation = useRef<Animation | null>(null);
  const expanded = useRef(false);

  useEffect(() => () => animation.current?.cancel(), []);

  function toggle(event: MouseEvent<HTMLElement>) {
    const details = event.currentTarget.parentElement as HTMLDetailsElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      animation.current?.cancel();
      animation.current = null;
      details.style.overflow = "";
      return;
    }
    event.preventDefault();
    expanded.current = animation.current ? !expanded.current : !details.open;
    const startHeight = details.getBoundingClientRect().height;
    animation.current?.cancel();
    details.open = true;
    const styles = getComputedStyle(details);
    const closedHeight =
      event.currentTarget.getBoundingClientRect().height +
      parseFloat(styles.paddingTop) +
      parseFloat(styles.paddingBottom) +
      parseFloat(styles.borderBottomWidth);
    const endHeight = expanded.current
      ? details.getBoundingClientRect().height
      : closedHeight;
    details.style.overflow = "hidden";
    const motion = details.animate(
      [{ height: startHeight + "px" }, { height: endHeight + "px" }],
      { duration: 240, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    animation.current = motion;
    motion.onfinish = () => {
      details.open = expanded.current;
      details.style.overflow = "";
      animation.current = null;
    };
  }

  return (
    <details>
      <summary onClick={toggle}>
        {title}
        <Plus size={18} aria-hidden="true" />
      </summary>
      <p>{text}</p>
    </details>
  );
}

export default function FAQ({ faq }: Pick<Site, "faq">) {
  return (
    <div className="faq-list">
      {faq.map((q) => (
        <FAQItem key={q.title} title={q.title} text={q.text} />
      ))}
    </div>
  );
}
