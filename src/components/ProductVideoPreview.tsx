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
  const [state, setState] = useState<"ready" | "playing" | "error">("ready");
  const title = en ? "Preview video" : "Video pratinjau";

  useEffect(() => {
    if (!active) player.current?.pause();
  }, [active]);

  function start() {
    const video = player.current;
    if (!video) return;
    setState("playing");
    video.src = src;
    void video.play().catch(() => {
      // Native controls remain available if the browser requires another tap.
    });
    requestAnimationFrame(() => video.focus({ preventScroll: true }));
  }

  return (
    <div className="detail-inline-preview">
      <video
        ref={player}
        className="detail-inline-video"
        controls={state === "playing"}
        playsInline
        preload="none"
        tabIndex={state === "playing" ? 0 : -1}
        aria-label={title}
        aria-hidden={state !== "playing"}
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
