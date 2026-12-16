import Link from "next/link";

export default function NotFound() {
  return (
    <main id="konten" className="shell page">
      <h1>Halaman tidak ditemukan</h1>
      <Link href="/menu" className="link">
        Lihat semua menu
      </Link>
    </main>
  );
}
