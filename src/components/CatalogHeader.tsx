"use client";
import Link from "next/link";
import Image from "next/image";
import { Globe, Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import CartDrawer from "./CartDrawer";
export default function CatalogHeader({ en }: { en: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const links = [
    ["/", en ? "Home" : "Beranda"],
    ["/menu", en ? "Explore the menu" : "Pilihan Menu"],
    ["/cara-pendaftaran", en ? "How to enroll" : "Cara Pendaftaran"],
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
        <nav id="navigation" className={open ? "visible" : ""}>
          {links.map(([url, label]) => (
            <Link
              href={url}
              key={url}
              aria-current={
                pathname === url || pathname.startsWith(url + "/")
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
          <label className="language">
            <Globe size={17} />
            <select
              aria-label={en ? "Language" : "Bahasa"}
              value={en ? "en" : "id"}
              onChange={(e) => {
                document.cookie =
                  "lang=" +
                  e.target.value +
                  "; Path=/; Max-Age=31536000; SameSite=Lax";
                location.reload();
              }}
            >
              <option value="id">ID</option>
              <option value="en">EN</option>
            </select>
          </label>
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
