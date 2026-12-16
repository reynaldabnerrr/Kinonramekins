import { WheatOff } from "lucide-react";
import type { Course } from "@/types";
import CatalogAddButton from "./CatalogAddButton";
import { OrderedImage } from "./LoadOrder";
import TrackedCourseLink from "./TrackedCourseLink";
import { formatPrice } from "@/lib/catalog";

function BestSellerStamp() {
  return (
    <div className="card-stamp" role="img" aria-label="Best Seller">
      <svg viewBox="0 0 88 88" width="70" height="70" fill="none" aria-hidden="true">
        <circle
          cx="44"
          cy="44"
          r="42"
          fill="#fff9ee"
          stroke="#24120d"
          strokeOpacity="0.16"
          strokeWidth="1.2"
        />
        {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => (
          <line
            key={deg}
            x1="44"
            y1="10.5"
            x2="44"
            y2="16"
            stroke="#110d0b"
            strokeWidth="3.2"
            strokeLinecap="round"
            transform={`rotate(${deg} 44 44)`}
          />
        ))}
        <polygon
          points="44,21.5 53.7,31.7 66.3,37.7 59.7,50.1 57.8,64 44,61.5 30.2,64 28.3,50.1 21.7,37.7 34.3,31.7"
          fill="#fff9ee"
          stroke="#110d0b"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <text
          x="44"
          y="42.5"
          textAnchor="middle"
          fill="#110d0b"
          fontFamily="Kollektif, sans-serif"
          fontWeight="700"
          fontSize="8.6"
          letterSpacing="0.4"
        >
          BEST
        </text>
        <text
          x="44"
          y="51.5"
          textAnchor="middle"
          fill="#110d0b"
          fontFamily="Kollektif, sans-serif"
          fontWeight="700"
          fontSize="8.6"
          letterSpacing="0.3"
        >
          SELLER
        </text>
      </svg>
    </div>
  );
}

function NewStamp() {
  return (
    <div className="card-stamp" role="img" aria-label="New">
      <svg viewBox="0 0 88 88" width="70" height="70" fill="none" aria-hidden="true">
        <path
          d="M80.5 44Q86.66 52.49 77.72 57.97Q80.17 68.17 69.81 69.81Q68.17 80.17 57.97 77.72Q52.49 86.66 44 80.5Q35.51 86.66 30.03 77.72Q19.83 80.17 18.19 69.81Q7.83 68.17 10.28 57.97Q1.34 52.49 7.5 44Q1.34 35.51 10.28 30.03Q7.83 19.83 18.19 18.19Q19.83 7.83 30.03 10.28Q35.51 1.34 44 7.5Q52.49 1.34 57.97 10.28Q68.17 7.83 69.81 18.19Q80.17 19.83 77.72 30.03Q86.66 35.51 80.5 44Z"
          fill="#110d0b"
          stroke="#fff9ee"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <circle
          cx="44"
          cy="44"
          r="30.5"
          stroke="#fff9ee"
          strokeOpacity="0.35"
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />
        <text
          x="44"
          y="49.5"
          textAnchor="middle"
          fill="#fff9ee"
          fontFamily="Kollektif, sans-serif"
          fontWeight="700"
          fontSize="16"
          letterSpacing="1.2"
        >
          NEW
        </text>
      </svg>
    </div>
  );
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
  const isBestSeller = badge === "best seller";
  const isNew = badge === "new";
  const newFlavor =
    badge === "new flavor" &&
    course.components?.match(/\[NEW\]\s*([^,.;]+)/i)?.[1];
  const gluten = course.tags?.find((tag) => tag.filter === "gluten-free");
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
            alt=""
            src={course.gallery[0]}
            loading={eager ? "eager" : undefined}
            sizes="(max-width: 720px) 46vw, 24vw"
          />
          {gluten && (
            <span className="gluten-badge">
              <WheatOff size={15} aria-hidden="true" />
              {gluten.label}
            </span>
          )}
          {isBestSeller ? (
            <BestSellerStamp />
          ) : isNew ? (
            <NewStamp />
          ) : isChristmas ? (
            <ChristmasStamp />
          ) : (
            course.badge && (
              <span className="product-badge">
                {badge === "new flavor" && !en ? "Varian baru" : course.badge}
              </span>
            )
          )}
        </div>
        <small>
          {[
            course.kind === "recipe"
              ? en
                ? "Recipe"
                : "Resep"
              : course.category,
            ...(course.tags ?? [])
              .filter((t) => t !== gluten)
              .slice(0, 2)
              .map((t) => t.label),
          ].join(" · ")}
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
          className="christmas-corner"
        />
      )}
    </article>
  );
}
