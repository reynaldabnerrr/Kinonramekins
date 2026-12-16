"use client";

import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import CartDrawer from "./CartDrawer";

export default function CatalogHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const links = [
    ["/", "Beranda"],
    ["/menu", "Menu"],
    ["/cara-pendaftaran", "Cara daftar"],
  ];
  useEffect(() => {
    if (!open) return;
    function dismiss(event: Event) {
      const target = event.target;
      if (
        target instanceof Element &&
        !header.current?.contains(target) &&
        !target.closest(".select-content")
      )
        setOpen(false);
    }
    const wide = window.matchMedia("(min-width: 721px)");
    const close = () => setOpen(false);
    wide.addEventListener("change", close);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      wide.removeEventListener("change", close);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open]);

  return (
    <header
      ref={header}
      className="top"
      onKeyDown={(event) => {
        if (open && event.key === "Escape" && !event.defaultPrevented) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <div className="shell header">
        <Link href="/" onClick={() => setOpen(false)}>
          <Image
            src="/bakes/brand.png"
            width={145}
            height={57}
            className="logo"
            alt="Kinonramekins"
            priority
          />
        </Link>
        <button
          ref={toggle}
          className="mobile-toggle"
          aria-controls="navigation"
          aria-label={open ? "Tutup navigasi" : "Buka navigasi"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav
          id="navigation"
          className={open ? "visible" : ""}
          aria-label="Navigasi utama"
        >
          {links.map(([url, label]) => (
            <Link
              href={url}
              key={url}
              aria-current={
                pathname === url ||
                (url !== "/" && pathname.startsWith(url + "/"))
                  ? "page"
                  : undefined
              }
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="nav-cart" onFocus={() => setOpen(false)}>
          <CartDrawer />
        </div>
      </div>
    </header>
  );
}
