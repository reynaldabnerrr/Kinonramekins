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
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (selected !== null && !dialog.current?.open) dialog.current?.showModal();
  }, [selected]);

  const review = selected === null ? null : entries[selected];

  return (
    <section className="reviews-section" aria-labelledby="reviews-title">
      <Reveal className="shell">
        <div className="section-heading reviews-heading">
          <h2 id="reviews-title">{title}</h2>
        </div>
        <LoadOrderProvider>
          <div className="review-collage">
            {columns.map((pair, colIndex) => (
              <div key={colIndex} className="review-col">
                {pair.map((index, rowIndex) => {
                  const entry = entries[index];
                  return (
                    <button
                      key={index}
                      type="button"
                      className="review-shot"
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
