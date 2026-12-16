"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { reviews } from "@/data/media";
import type { ReviewImage } from "@/types";
import { LoadOrderProvider, OrderedImage } from "./LoadOrder";
import Reveal from "./Reveal";

const DEFAULT_COLUMNS: [number, number][] = [
  [0, 2],
  [1, 7],
  [4, 9],
  [3, 8],
  [11, 10],
];

export default function ReviewsSection({
  en,
  title,
  entries = reviews,
  columns = DEFAULT_COLUMNS,
}: {
  en: boolean;
  title: string;
  entries?: ReviewImage[];
  columns?: number[][];
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const animFrameRef = useRef<number | null>(null);
  const dragMovedRef = useRef(false);
  const swayRef = useRef({
    lastLeft: 0,
    lastInputTime: 0,
    target: 0,
    current: 0,
    velocity: 0,
    rafId: null as number | null,
  });

  useEffect(() => {
    if (selected !== null && !dialog.current?.open) dialog.current?.showModal();
  }, [selected]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const sway = swayRef.current;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    sway.lastLeft = track.scrollLeft;
    sway.lastInputTime = performance.now();

    function stepSway(now: number) {
      if (!trackRef.current) {
        sway.rafId = null;
        return;
      }
      if (now - sway.lastInputTime > 48) {
        sway.target *= 0.82;
        if (Math.abs(sway.target) < 0.02) sway.target = 0;
      }
      const force = (sway.target - sway.current) * 0.16;
      sway.velocity = sway.velocity * 0.78 + force;
      sway.current += sway.velocity;

      if (
        Math.abs(sway.current) < 0.02 &&
        Math.abs(sway.velocity) < 0.02 &&
        Math.abs(sway.target) < 0.02
      ) {
        sway.current = 0;
        sway.velocity = 0;
        sway.target = 0;
        trackRef.current.style.setProperty("--review-sway", "0deg");
        sway.rafId = null;
        return;
      }

      trackRef.current.style.setProperty(
        "--review-sway",
        `${sway.current.toFixed(3)}deg`,
      );
      sway.rafId = requestAnimationFrame(stepSway);
    }

    function onScroll() {
      if (!track) return;
      const now = performance.now();
      const dt = Math.max(8, now - sway.lastInputTime);
      const dx = track.scrollLeft - sway.lastLeft;
      sway.lastLeft = track.scrollLeft;
      sway.lastInputTime = now;

      if (!reducedMotion.matches && Math.abs(dx) > 0.2) {
        const speed = dx / dt;
        sway.target = Math.max(-3.2, Math.min(3.2, speed * 2.4));
        if (sway.rafId === null) {
          sway.rafId = requestAnimationFrame(stepSway);
        }
      }
      syncControls();
    }

    function syncControls() {
      if (!track) return;
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      setCanPrev(track.scrollLeft > 2);
      setCanNext(track.scrollLeft < maxScroll - 2);
    }

    syncControls();
    track.addEventListener("scroll", onScroll, { passive: true });
    const observer = new ResizeObserver(syncControls);
    observer.observe(track);
    return () => {
      track.removeEventListener("scroll", onScroll);
      observer.disconnect();
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
      }
      if (sway.rafId !== null) {
        cancelAnimationFrame(sway.rafId);
        sway.rafId = null;
      }
    };
  }, [columns.length]);

  function stopMotion() {
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
  }

  function animateScrollTo(targetLeft: number, duration = 420) {
    const track = trackRef.current;
    if (!track) return;
    stopMotion();
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const clamped = Math.max(0, Math.min(maxScroll, targetLeft));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      track.scrollLeft = clamped;
      return;
    }
    const startLeft = track.scrollLeft;
    const delta = clamped - startLeft;
    if (Math.abs(delta) < 1) return;
    const startTime = performance.now();

    function step(now: number) {
      if (!trackRef.current) return;
      const elapsed = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      trackRef.current.scrollLeft = startLeft + delta * eased;
      if (elapsed < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      } else {
        animFrameRef.current = null;
      }
    }

    animFrameRef.current = requestAnimationFrame(step);
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const track = trackRef.current;
    if (!track) return;

    stopMotion();
    dragMovedRef.current = false;
    const startX = event.clientX;
    const startScrollLeft = track.scrollLeft;
    let lastX = startX;
    let lastTime = performance.now();
    let velocity = 0;

    function onPointerMove(moveEvent: PointerEvent) {
      if (!trackRef.current) return;
      const dx = moveEvent.clientX - startX;
      if (!dragMovedRef.current && Math.abs(dx) > 5) {
        dragMovedRef.current = true;
        trackRef.current.dataset.dragging = "true";
      }
      if (!dragMovedRef.current) return;
      const now = performance.now();
      const dt = Math.max(1, now - lastTime);
      velocity = (moveEvent.clientX - lastX) / dt;
      lastX = moveEvent.clientX;
      lastTime = now;
      trackRef.current.scrollLeft = startScrollLeft - dx;
    }

    function onPointerUp() {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      if (!trackRef.current) return;
      delete trackRef.current.dataset.dragging;

      if (!dragMovedRef.current) return;
      let momentum = Math.max(-2.2, Math.min(2.2, velocity));
      let prevTime = performance.now();

      function glide(now: number) {
        if (!trackRef.current) return;
        const dt = Math.min(32, now - prevTime);
        prevTime = now;
        if (Math.abs(momentum) < 0.025) {
          animFrameRef.current = null;
          return;
        }
        trackRef.current.scrollLeft -= momentum * dt;
        momentum *= Math.pow(0.93, dt / 16);
        animFrameRef.current = requestAnimationFrame(glide);
      }

      if (Math.abs(momentum) > 0.06) {
        animFrameRef.current = requestAnimationFrame(glide);
      }
      window.setTimeout(() => {
        dragMovedRef.current = false;
      }, 60);
    }

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
  }

  const review = selected === null ? null : entries[selected];

  return (
    <section className="reviews-section" aria-labelledby="reviews-title">
      <Reveal className="shell">
        <div className="section-heading reviews-heading">
          <h2 id="reviews-title">{title}</h2>
          {(canPrev || canNext) && (
            <div className="reviews-nav">
              <button
                type="button"
                className="round"
                disabled={!canPrev}
                onClick={() => {
                  const track = trackRef.current;
                  if (!track) return;
                  animateScrollTo(
                    track.scrollLeft - Math.max(260, track.clientWidth * 0.68),
                  );
                }}
                aria-label={
                  en ? "Scroll testimonials left" : "Geser testimoni ke kiri"
                }
              >
                <ArrowLeft size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="round"
                disabled={!canNext}
                onClick={() => {
                  const track = trackRef.current;
                  if (!track) return;
                  animateScrollTo(
                    track.scrollLeft + Math.max(260, track.clientWidth * 0.68),
                  );
                }}
                aria-label={
                  en ? "Scroll testimonials right" : "Geser testimoni ke kanan"
                }
              >
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
        <LoadOrderProvider>
          <div
            ref={trackRef}
            className="review-collage"
            role="region"
            aria-labelledby="reviews-title"
            tabIndex={0}
            onPointerDown={handlePointerDown}
            onClickCapture={(event) => {
              if (dragMovedRef.current) {
                event.preventDefault();
                event.stopPropagation();
                dragMovedRef.current = false;
              }
            }}
          >
            {columns.map((pair, colIndex) => (
              <div key={colIndex} className="review-col">
                {pair.map((index, rowIndex) => {
                  const entry = entries[index];
                  if (!entry) return null;
                  return (
                    <button
                      key={index}
                      type="button"
                      className="review-shot"
                      draggable={false}
                      onClick={() => setSelected(index)}
                      aria-label={`${en ? "Read testimonial" : "Baca testimoni"} ${index + 1}`}
                    >
                      <OrderedImage
                        order={colIndex * 2 + rowIndex}
                        src={entry.src}
                        alt={entry.text}
                        lang="id"
                        width={entry.width}
                        height={entry.height}
                        draggable={false}
                        sizes="(max-width: 720px) 68vw, 260px"
                      />
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </LoadOrderProvider>
      </Reveal>
      <dialog
        ref={dialog}
        className="review-dialog"
        aria-labelledby="review-dialog-title"
        onClose={() => setSelected(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        onKeyDown={(event) => {
          if (selected === null) return;
          if (event.key === "ArrowRight") {
            event.preventDefault();
            setSelected((selected + 1) % entries.length);
          }
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            setSelected((selected - 1 + entries.length) % entries.length);
          }
        }}
      >
        <div className="review-dialog-inner">
          <div className="review-dialog-header">
            <h2 id="review-dialog-title">
              {en ? "Testimonial" : "Testimoni"} {(selected ?? 0) + 1} /{" "}
              {entries.length}
            </h2>
            <button
              type="button"
              className="round"
              aria-label={en ? "Close" : "Tutup"}
              onClick={() => dialog.current?.close()}
            >
              <X size={20} />
            </button>
          </div>
          {review && (
            <div className="review-expanded">
              <Image
                src={review.src}
                alt={review.text}
                lang="id"
                fill
                sizes="(max-width: 900px) 90vw, 850px"
              />
            </div>
          )}
          <div className="review-dialog-controls">
            <button
              type="button"
              className="round"
              aria-label={en ? "Previous testimonial" : "Testimoni sebelumnya"}
              onClick={() =>
                setSelected(
                  ((selected ?? 0) - 1 + entries.length) % entries.length,
                )
              }
            >
              <ArrowLeft size={20} />
            </button>
            <button
              type="button"
              className="round"
              aria-label={en ? "Next testimonial" : "Testimoni berikutnya"}
              onClick={() =>
                setSelected(((selected ?? 0) + 1) % entries.length)
              }
            >
              <ArrowRight size={20} />
            </button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
