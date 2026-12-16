"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { reviews } from "@/data/media";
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
  columns = DEFAULT_COLUMNS,
}: {
  en: boolean;
  columns?: [number, number][];
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (selected !== null && !dialog.current?.open) dialog.current?.showModal();
  }, [selected]);

  const review = selected === null ? null : reviews[selected];

  return (
    <section className="reviews-section" aria-labelledby="reviews-title">
      <Reveal className="shell">
        <div className="section-heading reviews-heading">
          <h2 id="reviews-title">
            {en ? "What people said" : "Kata mereka"}
          </h2>
        </div>
        <LoadOrderProvider>
          <div
            className="review-collage"
            role="region"
            aria-labelledby="reviews-title"
            tabIndex={0}
          >
            {columns.map((pair, colIndex) => (
              <div key={colIndex} className="review-col">
                {pair.map((index, rowIndex) => {
                  const entry = reviews[index];
                  return (
                    <button
                      key={entry.src}
                      type="button"
                      className="review-shot"
                      onClick={() => setSelected(index)}
                      aria-label={`${en ? "Read testimonial" : "Baca testimoni"} ${entry.number}`}
                    >
                      <OrderedImage
                        order={colIndex * 2 + rowIndex}
                        src={entry.src}
                        alt={entry.text}
                        lang="id"
                        width={entry.width}
                        height={entry.height}
                        sizes="(max-width: 720px) 68vw, 250px"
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
