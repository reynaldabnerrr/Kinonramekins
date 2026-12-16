"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { videos } from "@/data/media";
import { formatPrice } from "@/lib/catalog";
import { trackSelectItem } from "@/lib/gtag";
import type { Course } from "@/types";
import CatalogAddButton from "./CatalogAddButton";
import ItemListTracker from "./ItemListTracker";
import Reveal from "./Reveal";

function VideoCard({
  item,
  course,
  index,
  en,
  listId,
  listName,
}: {
  item: (typeof videos)[number];
  course: Course;
  index: number;
  en: boolean;
  listId: string;
  listName: string;
}) {
  const player = useRef<HTMLVideoElement>(null);
  const pausedByUser = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = player.current;
    if (!video) return;
    let visible = false;
    function syncPlayback() {
      if (!video) return;
      if (visible && !document.hidden && !pausedByUser.current) {
        if (!video.getAttribute("src")) video.src = `/videos/${item.slug}.mp4`;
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
  }, [item.slug]);

  return (
    <article className="video-card" data-reveal-item="">
      <div className="video-frame">
        <video
          ref={player}
          poster={`/videos/${item.slug}.jpg`}
          autoPlay
          muted
          loop
          playsInline
          preload="none"
          aria-label={course.name}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
        <span className="menu-ribbon menu-ribbon-best">Best Seller</span>
        <button
          className="video-toggle"
          aria-label={`${playing ? (en ? "Pause" : "Jeda") : en ? "Play" : "Putar"} ${course.name}`}
          onClick={() => {
            const video = player.current;
            if (!video) return;
            if (video.paused) {
              pausedByUser.current = false;
              if (!video.getAttribute("src"))
                video.src = `/videos/${item.slug}.mp4`;
              void video.play().catch(() => {});
            } else {
              pausedByUser.current = true;
              video.pause();
            }
          }}
        >
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </button>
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
  courses = [],
}: {
  en: boolean;
  courses?: Course[];
}) {
  const entries = courses
    .map((course) => {
      const item = videos.find((v) => v.course === course.id);
      return item ? { item, course } : null;
    })
    .filter(
      (entry): entry is { item: (typeof videos)[number]; course: Course } =>
        Boolean(entry),
    );

  if (!entries.length) return null;

  const listId = "home_best_seller";
  const title = en ? "Crowd favorites" : "Menu Favorit";

  return (
    <Reveal
      as="section"
      className="shell video-section"
      aria-labelledby="video-title"
    >
      <ItemListTracker
        listId={listId}
        listName={title}
        courses={entries.map((entry) => ({
          id: entry.course.id,
          name: entry.course.name,
          category: entry.course.category,
          kind: entry.course.kind,
          price: entry.course.price,
        }))}
      />
      <div className="section-heading">
        <h2 id="video-title">{title}</h2>
        <Link className="link" href="/menu?kategori=best-seller">
          {en ? "See all menus" : "Lihat semua menu"}
          <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
      </div>
      <div
        className="video-rail"
        tabIndex={0}
        role="region"
        aria-label={title}
      >
        {entries.map(({ item, course }, index) => (
          <VideoCard
            key={item.slug}
            item={item}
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
