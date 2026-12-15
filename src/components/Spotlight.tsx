"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ArrowLeft, ArrowRight } from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import type { Site } from "@/lib/site";
export default function Spotlight({ heroes, en }: Pick<Site, "heroes" | "en">) {
  const [index, setIndex] = useState(0);
  const hero = heroes[index] ?? heroes[0];
  if (!hero) return null;
  const { title, text, item, photo, style } = hero;
  const dark = style === "dark";
  const href = "/menu/" + item.id;
  return (
    <section
      className={"feature " + style}
      aria-label={en ? "Featured classes" : "Kelas unggulan"}
    >
      {dark && (
        <Image
          src={photo}
          fill
          sizes="100vw"
          className="backdrop"
          alt=""
          priority
          quality={90}
        />
      )}
      <div className="shell hero" key={item.id + index} aria-live="polite">
        <div className="heading">
          <span className="welcome">
            {en
              ? "Welcome to Kinonramekins"
              : "Selamat datang di Kinonramekins"}
          </span>
          <p>
            {item.kind === "recipe"
              ? en
                ? "Written recipe"
                : "Resep tertulis"
              : en
                ? "Online baking classes"
                : "Kelas baking online"}
          </p>
          <h1>{title}</h1>
        </div>
        {!dark && (
          <Link className="cookie" href={href}>
            <Image
              width={1178}
              height={987}
              src={photo}
              alt={item.name}
              priority
              quality={90}
              sizes="(max-width: 720px) 90vw, 51vw"
            />
          </Link>
        )}
        <div className="intro">
          <p>{text}</p>
          <div className="actions">
            <Link className="button" href="/menu">
              {en ? "Explore the menu" : "Lihat Pilihan Menu"}
              <ArrowUpRight size={19} />
            </Link>
            <Link className="link" href="/cara-pendaftaran">
              {en ? "How to enroll" : "Cara Pendaftaran"}
            </Link>
          </div>
        </div>
        <div className="caption">
          {heroes.length > 1 && (
            <button
              className="round"
              aria-label={en ? "Previous" : "Sebelumnya"}
              onClick={() =>
                setIndex((index - 1 + heroes.length) % heroes.length)
              }
            >
              <ArrowLeft size={19} />
            </button>
          )}
          <Link href={href}>
            <strong>{item.name}</strong>
            <span>{formatPrice(item.price)}</span>
          </Link>
          {heroes.length > 1 && (
            <button
              className="round"
              aria-label={en ? "Next" : "Berikutnya"}
              onClick={() => setIndex((index + 1) % heroes.length)}
            >
              <ArrowRight size={19} />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
