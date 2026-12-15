"use client";
import Link from "next/link";
import Image from "next/image";
import { Globe, Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import CartDrawer from "./CartDrawer";
import Select from "./Select";
import { chooseLanguage } from "@/lib/language";
export default function CatalogHeader({ en }: { en: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const links = [
    ["/", en ? "Home" : "Beranda"],
    ["/menu", "Menu"],
    ["/cara-pendaftaran", "FAQ"],
  ];
  return (
    <header className="top">
      <div
        className="shell header"
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
        }}
      >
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
        <nav
          id="navigation"
          className={open ? "visible" : ""}
          aria-label={en ? "Main navigation" : "Navigasi utama"}
        >
          {links.map(([url, label]) => (
            <Link
              href={url}
              key={url}
              aria-current={
                url === "/"
                  ? pathname === "/"
                    ? "page"
                    : undefined
                  : pathname === url || pathname.startsWith(url + "/")
                    ? "page"
                    : undefined
              }
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="tools">
          <Select
            label={en ? "Language" : "Bahasa"}
            value={en ? "en" : "id"}
            compact
            icon={<Globe size={17} aria-hidden="true" />}
            options={[
              { value: "id", label: "Bahasa Indonesia", shortLabel: "ID" },
              { value: "en", label: "English", shortLabel: "EN" },
            ]}
            onChange={chooseLanguage}
          />
          <CartDrawer />
          <button
            className="mobile-toggle"
            aria-controls="navigation"
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
