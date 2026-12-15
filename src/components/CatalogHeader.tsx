"use client";
import Link from "next/link";
import Image from "next/image";
import { Globe, Menu, Search, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import CartDrawer from "./CartDrawer";
import Select from "./Select";
import { chooseLanguage } from "@/lib/language";
export default function CatalogHeader({ en }: { en: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const links = [
    ["/menu?kategori=best-seller", en ? "Best Sellers" : "Best Seller"],
    ["/menu?kategori=christmas", en ? "Christmas" : "Edisi Natal"],
    ["/#bundle-title", en ? "Bundles" : "Paket Bundling"],
    ["/cara-pendaftaran#faq-title", en ? "FAQ" : "Tanya Jawab"],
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
          aria-label={en ? "Quick navigation" : "Navigasi utama"}
        >
          {links.map(([url, label]) => (
            <Link
              href={url}
              key={url}
              aria-current={
                url === "/cara-pendaftaran#faq-title" &&
                pathname === "/cara-pendaftaran"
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
          <Link
            href="/menu"
            className="header-search"
            aria-label={en ? "Search menu" : "Cari menu"}
            title={en ? "Search menu" : "Cari menu"}
            onClick={() => setOpen(false)}
          >
            <Search size={17} aria-hidden="true" />
          </Link>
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
