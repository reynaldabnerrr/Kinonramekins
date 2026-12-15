"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { videos } from "@/data/media";
import Reveal from "./Reveal";

function VideoCard({
  item,
  en,
}: {
  item: (typeof videos)[number];
  en: boolean;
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
          aria-label={item.title}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
        <button
          className="video-toggle"
          aria-label={`${playing ? (en ? "Pause" : "Jeda") : en ? "Play" : "Putar"} ${item.title}`}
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
      <Link href={`/menu/${item.course}`} className="video-caption">
        <h3>{item.title}</h3>
        <ArrowUpRight size={18} aria-hidden="true" />
      </Link>
    </article>
  );
}

export default function VideoSection({ en }: { en: boolean }) {
  return (
    <Reveal
      as="section"
      className="shell video-section"
      aria-labelledby="video-title"
    >
      <div className="section-heading">
        <div>
          <h2 id="video-title">
            {en ? "Peek inside the kitchen" : "Intip hasil jadinya"}
          </h2>
          <p className="section-sub">
            {en
              ? "A quick look at the bakes you’ll make step by step."
              : "Sekilas tekstur dan hasil akhir menu yang bakal kamu buat."}
          </p>
        </div>
      </div>
      <div
        className="video-rail"
        tabIndex={0}
        role="region"
        aria-label={en ? "Menu videos" : "Video menu"}
      >
        {videos.map((item) => (
          <VideoCard key={item.slug} item={item} en={en} />
        ))}
      </div>
    </Reveal>
  );
}
