"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import type { Course } from "@/types";
import ProductVideoPreview from "./ProductVideoPreview";

function useVideoFrame(src?: string) {
  const [frame, setFrame] = useState<{ src: string; image: string }>();

  useEffect(() => {
    if (!src) return;
    const video = document.createElement("video");
    video.crossOrigin = "anonymous";
    video.preload = "metadata";
    video.muted = true;
    video.playsInline = true;

    function release() {
      video.removeEventListener("loadedmetadata", seek);
      video.removeEventListener("seeked", capture);
      video.removeEventListener("error", release);
      video.removeAttribute("src");
      video.load();
    }

    function seek() {
      if (Number.isFinite(video.duration) && video.duration > 0)
        video.currentTime = Math.min(0.6, video.duration / 3);
      else release();
    }

    function capture() {
      const { videoWidth, videoHeight } = video;
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 640 / Math.max(videoWidth, videoHeight));
      canvas.width = Math.max(1, Math.round(videoWidth * scale));
      canvas.height = Math.max(1, Math.round(videoHeight * scale));
      try {
        const context = canvas.getContext("2d");
        if (context && src) {
          context.drawImage(video, 0, 0, canvas.width, canvas.height);
          setFrame({ src, image: canvas.toDataURL("image/jpeg", 0.85) });
        }
      } catch {
        // The play icon still identifies the video if a frame cannot be captured.
      } finally {
        release();
      }
    }

    video.addEventListener("loadedmetadata", seek, { once: true });
    video.addEventListener("seeked", capture, { once: true });
    video.addEventListener("error", release, { once: true });
    video.src = src;
    return release;
  }, [src]);

  return frame?.src === src ? frame?.image : undefined;
}

export default function Gallery({
  images,
  alts,
  name,
  preview,
  en,
}: {
  images: string[];
  alts?: (string | null)[];
  name: string;
  preview?: Course["preview"];
  en: boolean;
}) {
  const [current, setCurrent] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const thumbnails = useRef<HTMLDivElement>(null);
  const cover =
    preview?.poster && !images.includes(preview.poster)
      ? preview.poster
      : undefined;
  const frame = useVideoFrame(cover ? undefined : preview?.src);
  const videoPoster = cover ?? frame;
  const media = preview ? [...images, videoPoster] : images;
  const videoIndex = preview ? images.length : -1;
  const canSwipe = media.length > 1;
  const label = en ? "Product gallery" : "Galeri produk";
  const videoLabel = en ? "Preview video" : "Video pratinjau";

  function select(index: number) {
    const gallery = track.current;
    if (!gallery) return;
    gallery.scrollLeft = gallery.clientWidth * index;
    setCurrent(index);
  }

  useEffect(() => {
    const rail = thumbnails.current;
    const item = rail?.children.item(current) as HTMLElement | null;
    if (!rail || !item) return;
    const left = item.offsetLeft - 4;
    const right = item.offsetLeft + item.offsetWidth + 4;
    if (left < rail.scrollLeft) rail.scrollLeft = left;
    if (right > rail.scrollLeft + rail.clientWidth)
      rail.scrollLeft = right - rail.clientWidth;
  }, [current]);

  return (
    <div className="gallery">
      <div
        ref={track}
        className="gallery-track"
        role="region"
        aria-label={label}
        tabIndex={canSwipe ? 0 : undefined}
        onScroll={(event) => {
          const { scrollLeft, clientWidth } = event.currentTarget;
          if (clientWidth) setCurrent(Math.round(scrollLeft / clientWidth));
        }}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          const next = current + (event.key === "ArrowRight" ? 1 : -1);
          select(Math.max(0, Math.min(next, media.length - 1)));
        }}
      >
        {images.map((url, index) => (
          <div className="gallery-slide" key={index} inert={index !== current}>
            <Image
              fill
              src={url}
              alt={alts?.[index]?.trim() || name}
              priority={index === 0}
              sizes="(max-width:720px) 92vw,46vw"
            />
          </div>
        ))}
        {preview && (
          <div className="gallery-slide" inert={current !== videoIndex}>
            <ProductVideoPreview
              key={preview.src}
              src={preview.src}
              poster={videoPoster}
              active={current === videoIndex}
              en={en}
            />
          </div>
        )}
      </div>
      {canSwipe && (
        <div ref={thumbnails} className="gallery-thumbnails">
          {media.map((url, i) => (
            <button
              type="button"
              key={i}
              onClick={() => select(i)}
              aria-pressed={i === current}
              aria-label={
                i === videoIndex
                  ? videoLabel
                  : (en ? "Photo " : "Foto ") + (i + 1)
              }
            >
              {url && <Image alt="" src={url} fill sizes="76px" />}
              {i === videoIndex && (
                <span className="gallery-video-icon">
                  <Play size={13} fill="currentColor" aria-hidden="true" />
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
