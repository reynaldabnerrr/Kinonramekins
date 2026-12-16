import { EggOff, Hand, Leaf, Smile, WheatOff } from "lucide-react";
import type { Course, CourseTag } from "@/types";
import CatalogAddButton from "./CatalogAddButton";
import { OrderedImage } from "./LoadOrder";
import TrackedCourseLink from "./TrackedCourseLink";
import { formatPrice } from "@/lib/catalog";

function StatusBanner({ badge, en }: { badge: string; en: boolean }) {
  const key = badge.trim().toLowerCase();
  if (key === "best seller") {
    return <span className="menu-ribbon menu-ribbon-best">Best Seller</span>;
  }
  const isNewFlavor = key === "new flavor";
  if (key === "new" || isNewFlavor) {
    return (
      <span className="menu-ribbon menu-ribbon-new">
        {isNewFlavor ? (en ? "New flavor" : "Varian baru") : "New"}
      </span>
    );
  }
  return <span className="menu-ribbon">{badge}</span>;
}

function ChristmasStamp() {
  return (
    <div
      className="card-stamp card-stamp-left"
      role="img"
      aria-label="Christmas Special"
    >
      <svg viewBox="0 0 88 88" width="70" height="70" fill="none" aria-hidden="true">
        <circle
          cx="44"
          cy="44"
          r="42"
          fill="#fff9ee"
          stroke="#941e1b"
          strokeOpacity="0.28"
          strokeWidth="1.2"
        />
        <circle
          cx="44"
          cy="44"
          r="36"
          stroke="#941e1b"
          strokeWidth="1.8"
          strokeDasharray="3.2 2.8"
        />
        <polygon
          points="44,15 45.8,19.3 50.4,19.7 46.9,22.7 48,27.2 44,24.8 40,27.2 41.1,22.7 37.6,19.7 42.2,19.3"
          fill="#1f3a2c"
        />
        <text
          x="44"
          y="43"
          textAnchor="middle"
          fill="#941e1b"
          fontFamily="Kollektif, sans-serif"
          fontWeight="700"
          fontSize="7.4"
          letterSpacing="0.5"
        >
          CHRISTMAS
        </text>
        <text
          x="44"
          y="53"
          textAnchor="middle"
          fill="#1f3a2c"
          fontFamily="Kollektif, sans-serif"
          fontWeight="700"
          fontSize="7.4"
          letterSpacing="0.8"
        >
          SPECIAL
        </text>
        <path
          d="M32 61.5H56"
          stroke="#941e1b"
          strokeOpacity="0.45"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="44" cy="67" r="2" fill="#941e1b" />
      </svg>
    </div>
  );
}

function TagSealIcon({
  tagKey,
  color,
}: {
  tagKey: CourseTag["key"];
  color: string;
}) {
  const props = {
    x: 33,
    y: 15,
    width: 22,
    height: 22,
    color,
    strokeWidth: 2.1,
    "aria-hidden": true as const,
  };
  switch (tagKey) {
    case "gluten-free":
    case "gf-option":
      return <WheatOff {...props} />;
    case "no-mixer":
      return <Hand {...props} />;
    case "vegan":
    case "vegan-option":
      return <Leaf {...props} />;
    case "eggless":
      return <EggOff {...props} />;
    case "beginner":
      return <Smile {...props} />;
  }
}

function buildScallopPath(
  cx: number,
  cy: number,
  teeth: number,
  outerR: number,
  innerR: number,
) {
  const step = Math.PI / teeth;
  const parts: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const angle = i * step - Math.PI / 2;
    const radius = i % 2 === 0 ? outerR : innerR;
    const x = (cx + Math.cos(angle) * radius).toFixed(2);
    const y = (cy + Math.sin(angle) * radius).toFixed(2);
    parts.push(`${i === 0 ? "M" : "L"}${x} ${y}`);
  }
  return parts.join(" ") + "Z";
}

const SEAL_PATH = buildScallopPath(44, 44, 28, 43, 39.2);

function tagBadgeLines(key: CourseTag["key"], en: boolean): [string, string?] {
  switch (key) {
    case "gf-option":
      return en ? ["GLUTEN FREE", "OPTIONS"] : ["OPSI BEBAS", "GLUTEN"];
    case "gluten-free":
      return en ? ["GLUTEN", "FREE"] : ["BEBAS", "GLUTEN"];
    case "no-mixer":
      return en ? ["NO MIXER", "NEEDED"] : ["TANPA", "MIKSER"];
    case "vegan":
      return ["VEGAN"];
    case "vegan-option":
      return en ? ["VEGAN", "OPTION"] : ["OPSI", "VEGAN"];
    case "eggless":
      return en ? ["EGGLESS"] : ["TANPA", "TELUR"];
    case "beginner":
      return en ? ["BEGINNER", "FRIENDLY"] : ["COCOK", "PEMULA"];
  }
}

function TagSeal({ tag, en }: { tag: CourseTag; en: boolean }) {
  const [line1, line2] = tagBadgeLines(tag.key, en);
  const sealColor = "#110d0b";
  const creamColor = "#fff9ee";

  if (tag.key === "beginner") {
    return (
      <div className="card-stamp card-tag-seal" role="img" aria-label={tag.label}>
        <svg viewBox="0 0 88 88" width="68" height="68" fill="none" aria-hidden="true">
          <path
            d={SEAL_PATH}
            fill={sealColor}
            stroke={creamColor}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <circle cx="44" cy="44" r="35.5" stroke={creamColor} strokeWidth="1.2" />
          <circle cx="44" cy="44" r="32" stroke={creamColor} strokeWidth="1.1" />
          <text
            x="44"
            y="41.5"
            textAnchor="middle"
            fill={creamColor}
            fontFamily="Kollektif, sans-serif"
            fontWeight="700"
            fontSize="9"
            letterSpacing="0.4"
          >
            {line1}
          </text>
          {line2 && (
            <text
              x="44"
              y="53"
              textAnchor="middle"
              fill={creamColor}
              fontFamily="Kollektif, sans-serif"
              fontWeight="700"
              fontSize="9"
              letterSpacing="0.4"
            >
              {line2}
            </text>
          )}
        </svg>
      </div>
    );
  }

  return (
    <div className="card-stamp card-tag-seal" role="img" aria-label={tag.label}>
      <svg viewBox="0 0 88 88" width="68" height="68" fill="none" aria-hidden="true">
        <path
          d={SEAL_PATH}
          fill={sealColor}
          stroke={creamColor}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <circle cx="44" cy="44" r="35.5" stroke={creamColor} strokeWidth="1.2" />
        <path d="M8.5 44A35.5 35.5 0 0 1 79.5 44Z" fill={creamColor} />
        <TagSealIcon tagKey={tag.key} color={sealColor} />
        {line2 ? (
          <>
            <text
              x="44"
              y="55.5"
              textAnchor="middle"
              fill={creamColor}
              fontFamily="Kollektif, sans-serif"
              fontWeight="700"
              fontSize="7.4"
              letterSpacing="0.35"
            >
              {line1}
            </text>
            <text
              x="44"
              y="65.5"
              textAnchor="middle"
              fill={creamColor}
              fontFamily="Kollektif, sans-serif"
              fontWeight="700"
              fontSize="7.4"
              letterSpacing="0.35"
            >
              {line2}
            </text>
          </>
        ) : (
          <text
            x="44"
            y="61"
            textAnchor="middle"
            fill={creamColor}
            fontFamily="Kollektif, sans-serif"
            fontWeight="700"
            fontSize="9.5"
            letterSpacing="0.5"
          >
            {line1}
          </text>
        )}
      </svg>
    </div>
  );
}

export default function CourseCard({
  course,
  en,
  order = 0,
  eager = false,
  listId,
  listName,
  index,
}: {
  course: Course;
  en: boolean;
  order?: number;
  eager?: boolean;
  listId?: string;
  listName?: string;
  index?: number;
}) {
  const badge = course.badge?.trim().toLowerCase();
  const isNewFlavor = badge === "new flavor";
  const isBundle = badge === "bundle";
  const newFlavor =
    isNewFlavor &&
    course.components?.match(/\[NEW\]\s*([^,.;]+)/i)?.[1];
  const tags = course.tags ?? [];
  const isChristmas = badge?.includes("christmas") ?? false;

  return (
    <article
      className={isChristmas ? "card card-christmas" : "card"}
      data-reveal-item=""
    >
      <div className="card-content">
        <div className="photo">
          <OrderedImage
            order={order}
            fill
            alt={course.galleryAlts?.[0]?.trim() || course.name}
            src={course.gallery[0]}
            loading={eager ? "eager" : undefined}
            sizes="(max-width: 720px) 46vw, 24vw"
          />
          {isChristmas && <ChristmasStamp />}
          {!isChristmas && !isBundle && course.badge && (
            <StatusBanner badge={course.badge} en={en} />
          )}
          {tags.length > 0 && (
            <div className="card-stamps">
              {tags.map((tag) => (
                <TagSeal key={tag.key} tag={tag} en={en} />
              ))}
            </div>
          )}
        </div>
        <small>
          {course.kind === "recipe"
            ? en
              ? "Recipe"
              : "Resep"
            : course.category}
        </small>
        <h3>
          <TrackedCourseLink
            className="card-link"
            course={course}
            listId={listId}
            listName={listName}
            index={index}
          >
            {course.name}
          </TrackedCourseLink>
        </h3>
        {newFlavor && <small>{newFlavor}</small>}
      </div>
      <div className="card-actions">
        <div className="card-price">
          <strong>{formatPrice(course.price)}</strong>
          {course.bundleWith && (
            <span className="card-bundle-note">
              {en
                ? `Bundle ${formatPrice(course.bundleWith.bundlePrice)}`
                : `Paket ${formatPrice(course.bundleWith.bundlePrice)}`}
            </span>
          )}
        </div>
        <CatalogAddButton course={course} small />
      </div>
      {isChristmas && (
        // eslint-disable-next-line @next/next/no-img-element -- transparent decorative pine & ribbon corner overlay
        <img
          src="/images/christmas-corner.webp"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="christmas-corner"
        />
      )}
    </article>
  );
}
