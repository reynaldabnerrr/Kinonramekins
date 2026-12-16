"use client";

import type { ReactNode } from "react";
import { trackWhatsAppClick, type WhatsAppPlacement } from "@/lib/gtag";

export default function WhatsAppLink({
  href,
  placement,
  className,
  children,
}: {
  href: string;
  placement: WhatsAppPlacement;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      className={className}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackWhatsAppClick({ placement, beacon: true })}
    >
      {children}
    </a>
  );
}
