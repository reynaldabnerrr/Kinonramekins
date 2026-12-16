"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import { trackSelectItem } from "@/lib/gtag";
import type { Course } from "@/types";
import CatalogAddButton from "./CatalogAddButton";
import ItemListTracker from "./ItemListTracker";
import Reveal from "./Reveal";

function FavoriteVideo({
  preview,
  name,
  en,
}: {
  preview: NonNullable<Course["preview"]>;
  name: string;
  en: boolean;
}) {
  const player = useRef<HTMLVideoElement>(null);
  const pausedByUser = useRef(false);
  const [playing, setPlaying] = useState(false);
  const { src, poster } = preview;

  useEffect(() => {
    const video = player.current;
    if (!video) return;
    let visible = false;
    function syncPlayback() {
      if (!video) return;
      if (visible && !document.hidden && !pausedByUser.current) {
        if (!video.getAttribute("src")) video.src = src;
        void video.play().catch(() => {});
      } else video.pause();
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        syncPlayback();
      },
      { threshold: 0.2 },
    );
    observer.observe(video);
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
      video.pause();
    };
  }, [src]);

  return (
    <>
      <video
        ref={player}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
        preload="none"
        aria-label={name}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        className="video-toggle"
        aria-label={`${playing ? (en ? "Pause" : "Jeda") : en ? "Play" : "Putar"} ${name}`}
        onClick={() => {
          const video = player.current;
          if (!video) return;
          if (video.paused) {
            pausedByUser.current = false;
            if (!video.getAttribute("src")) video.src = src;
            void video.play().catch(() => {});
          } else {
            pausedByUser.current = true;
            video.pause();
          }
        }}
      >
        {playing ? <Pause size={18} /> : <Play size={18} />}
      </button>
    </>
  );
}

function VideoCard({
  course,
  index,
  en,
  listId,
  listName,
}: {
  course: Course;
  index: number;
  en: boolean;
  listId: string;
  listName: string;
}) {
  return (
    <article className="video-card" data-reveal-item="">
      <div className="video-frame">
        {course.preview ? (
          <FavoriteVideo
            key={course.preview.src}
            preview={{
              ...course.preview,
              poster: course.preview.poster || course.gallery[0],
            }}
            name={course.name}
            en={en}
          />
        ) : (
          <Image
            src={course.gallery[0]}
            fill
            sizes="(max-width: 720px) 44vw, (max-width: 1020px) 30vw, 25vw"
            alt={course.galleryAlts?.[0]?.trim() || ""}
          />
        )}
        {course.badge?.toLowerCase() === "best seller" && (
          <span className="menu-ribbon menu-ribbon-best">Best Seller</span>
        )}
      </div>
      <div className="video-meta">
        <small>{course.category}</small>
        <Link
          href={`/menu/${course.id}`}
          className="video-caption"
          onClick={() =>
            trackSelectItem({
              course,
              listId,
              listName,
              index: index + 1,
            })
          }
        >
          <h3>{course.name}</h3>
          <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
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
    </article>
  );
}

export default function VideoSection({
  en,
  courses,
  title,
}: {
  en: boolean;
  courses: Course[];
  title: string;
}) {
  if (!courses.length) return null;

  const listId = "home_best_seller";

  return (
    <Reveal
      as="section"
      className="shell video-section"
      aria-labelledby="video-title"
    >
      <ItemListTracker
        listId={listId}
        listName={title}
        courses={courses.map((course) => ({
          id: course.id,
          name: course.name,
          category: course.category,
          kind: course.kind,
          price: course.price,
        }))}
      />
      <div className="section-heading">
        <h2 id="video-title">{title}</h2>
        <Link className="link" href="/menu?kategori=best-seller">
          {en ? "See all menus" : "Lihat semua menu"}
          <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
      </div>
      <div className="favorites-grid">
        {courses.map((course, index) => (
          <VideoCard
            key={course.id}
            course={course}
            index={index}
            en={en}
            listId={listId}
            listName={title}
          />
        ))}
      </div>
    </Reveal>
  );
}
