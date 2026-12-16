"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";

export default function ProductVideoPreview({
  src,
  poster,
  active,
  en,
}: {
  src: string;
  poster?: string;
  active: boolean;
  en: boolean;
}) {
  const player = useRef<HTMLVideoElement>(null);
  const previewSeekedRef = useRef(false);
  const [state, setState] = useState<"ready" | "playing" | "error">("ready");
  const title = en ? "Preview video" : "Video pratinjau";

  useEffect(() => {
    if (!active) player.current?.pause();
  }, [active]);

  function start() {
    const video = player.current;
    if (!video) return;
    setState("playing");
    if (!video.getAttribute("src")) video.src = src;
    else if (previewSeekedRef.current && video.paused) {
      video.currentTime = 0;
    }
    video.muted = false;
    void video.play().catch(() => {
      // Native controls remain available if the browser requires another tap.
    });
    requestAnimationFrame(() => video.focus({ preventScroll: true }));
  }

  return (
    <div className="detail-inline-preview" data-state={state}>
      <video
        ref={player}
        className="detail-inline-video"
        src={!poster || state === "playing" ? src : undefined}
        controls={state === "playing"}
        muted={state !== "playing"}
        playsInline
        preload={poster && state !== "playing" ? "none" : "auto"}
        tabIndex={state === "playing" ? 0 : -1}
        aria-label={title}
        aria-hidden={state !== "playing" && Boolean(poster)}
        onLoadedMetadata={(event) => {
          if (state !== "ready" || poster || previewSeekedRef.current) return;
          const video = event.currentTarget;
          if (!Number.isFinite(video.duration) || video.duration <= 0) return;
          previewSeekedRef.current = true;
          video.currentTime =
            video.duration <= 1.2
              ? video.duration * 0.5
              : Math.min(Math.max(1.8, video.duration * 0.25), video.duration - 0.35);
        }}
        onError={() => setState("error")}
      />
      {state !== "playing" && (
        <>
          {poster && (
            <Image
              src={poster}
              alt=""
              fill
              sizes="(max-width: 720px) 92vw, 46vw"
            />
          )}
          {state === "error" ? (
            <p className="detail-video-error" role="status">
              {en ? "Could not play the video." : "Video belum bisa diputar."}{" "}
              <button className="link" type="button" onClick={start}>
                {en ? "Try again" : "Coba lagi"}
              </button>
            </p>
          ) : (
            <button
              type="button"
              className="detail-preview-button"
              aria-label={en ? "Play preview video" : "Putar video pratinjau"}
              onClick={start}
            >
              <span className="detail-preview-play">
                <Play size={13} fill="currentColor" aria-hidden="true" />
              </span>
              <span>{en ? "Play video" : "Putar video"}</span>
            </button>
          )}
        </>
      )}
    </div>
  );
}
