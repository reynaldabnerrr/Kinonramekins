"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { reviews } from "@/data/media";

export default function ReviewsSection({ en }: { en: boolean }) {
  const [selected, setSelected] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const rail = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selected !== null && !dialog.current?.open) dialog.current?.showModal();
  }, [selected]);

  const review = selected === null ? null : reviews[selected];

  function stepRail(direction: -1 | 1) {
    const node = rail.current;
    if (!node) return;
    const distance = Math.max(280, Math.round(node.clientWidth * 0.72));
    node.scrollBy({ left: direction * distance, behavior: "smooth" });
  }

  return (
    <section className="reviews-section" aria-labelledby="reviews-title">
      <div className="shell">
        <div className="section-heading reviews-heading">
          <h2 id="reviews-title">{en ? "Testimonials" : "Testimoni"}</h2>
          <div className="reviews-controls">
            <button
              type="button"
              className="round"
              onClick={() => stepRail(-1)}
              aria-label={
                en ? "Scroll testimonials left" : "Geser testimoni ke kiri"
              }
            >
              <ArrowLeft size={18} />
            </button>
            <button
              type="button"
              className="round"
              onClick={() => stepRail(1)}
              aria-label={
                en ? "Scroll testimonials right" : "Geser testimoni ke kanan"
              }
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
        <div
          ref={rail}
          className="review-rail"
          role="region"
          tabIndex={0}
          aria-labelledby="reviews-title"
        >
          {reviews.map((entry, index) => (
            <button
              key={entry.src}
              type="button"
              className="review-card"
              onClick={() => setSelected(index)}
              aria-label={`${en ? "Read testimonial" : "Baca testimoni"} ${entry.number}`}
            >
              <span className="review-preview">
                <Image
                  src={entry.src}
                  alt={entry.text}
                  lang="id"
                  fill
                  sizes="(max-width: 720px) 90vw, (max-width: 1020px) 43vw, 29vw"
                />
              </span>
            </button>
          ))}
        </div>
      </div>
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
            setSelected((selected + 1) % reviews.length);
          }
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            setSelected((selected - 1 + reviews.length) % reviews.length);
          }
        }}
      >
        <div className="review-dialog-inner">
          <div className="review-dialog-header">
            <h2 id="review-dialog-title">
              {en ? "Testimonial" : "Testimoni"} {review?.number} /{" "}
              {reviews.length}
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
                  ((selected ?? 0) - 1 + reviews.length) % reviews.length,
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
                setSelected(((selected ?? 0) + 1) % reviews.length)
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
