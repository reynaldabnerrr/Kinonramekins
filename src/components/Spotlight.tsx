import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import type { Site } from "@/lib/site";
import TrackedCourseLink from "./TrackedCourseLink";
export default function Spotlight({ heroes, en }: Pick<Site, "heroes" | "en">) {
  const hero = heroes[0];
  if (!hero) return null;
  const { title, text, item, photo, style } = hero;
  const dark = style === "dark";
  const heroPhoto =
    !dark &&
    (photo.includes("signature.webp") ||
      photo.includes("743284faf19ee9c615597b5e68731ddc08543426"))
      ? "/images/hero-cookie.webp"
      : photo;
  const href = "/menu/" + item.id;
  const listId = "home_hero";
  const listName = en ? "Hero Spotlight" : "Sorotan Utama";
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
      <div className="shell hero">
        <div className="hero-copy">
          <div className="heading">
            <h1>{title}</h1>
          </div>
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
        </div>
        {!dark && (
          <TrackedCourseLink
            className="cookie"
            href={href}
            course={item}
            listId={listId}
            listName={listName}
            index={1}
          >
            <Image
              width={1178}
              height={987}
              src={heroPhoto}
              alt={item.name}
              priority
              quality={90}
              sizes="(max-width: 720px) 90vw, 51vw"
            />
          </TrackedCourseLink>
        )}
        <div className="caption">
          <TrackedCourseLink
            href={href}
            course={item}
            listId={listId}
            listName={listName}
            index={1}
          >
            <strong>{item.name}</strong>
            <span>{formatPrice(item.price)}</span>
          </TrackedCourseLink>
        </div>
      </div>
    </section>
  );
}
