"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import CartDrawer from "./CartDrawer";

const links = [
  { href: "/", label: "Beranda" },
  { href: "/menu", label: "Pilihan Menu" },
  { href: "/cara-pendaftaran", label: "Cara Pendaftaran" },
];

export default function CatalogHeader() {
  const pathname = usePathname();

  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link href="/" aria-label="Kinonramekins, beranda" className="wordmark">
          <Image src="/images/logo.png" width={170} height={170} alt="Kinonramekins" />
        </Link>

        <nav className="header-nav" aria-label="Navigasi utama">
          {links.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>

        <CartDrawer />
      </div>
    </header>
  );
}
