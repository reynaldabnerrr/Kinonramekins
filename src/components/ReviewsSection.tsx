"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, X, ZoomIn } from "lucide-react";
import { featuredReviews, reviews } from "@/data/media";

export default function ReviewsSection({ en }: { en: boolean }) {
  const [selected, setSelected] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (selected !== null && !dialog.current?.open) dialog.current?.showModal();
  }, [selected]);
  const review = selected === null ? null : reviews[selected];

  return (
    <section className="reviews-section" aria-labelledby="reviews-title">
      <div className="shell">
        <div className="section-heading">
          <h2 id="reviews-title">{en ? "Testimonials" : "Testimoni"}</h2>
          <button className="link" onClick={() => setSelected(0)}>{en ? "View all" : "Lihat semua"} (16)</button>
        </div>
        <div className="review-grid">
          {featuredReviews.map((index) => (
            <button key={reviews[index].src} className="review-card" onClick={() => setSelected(index)} aria-label={`${en ? "Read testimonial" : "Baca testimoni"} ${reviews[index].number}`}>
              <span className="review-preview"><Image src={reviews[index].src} alt={en ? "Original message from a class participant" : "Pesan asli peserta kelas"} fill sizes="(max-width: 720px) 90vw, (max-width: 1020px) 43vw, 29vw" /></span>
              <span className="review-caption">{en ? "View message" : "Lihat pesan"}<ZoomIn size={18} aria-hidden="true" /></span>
            </button>
          ))}
        </div>
      </div>
      <dialog ref={dialog} className="review-dialog" aria-labelledby="review-dialog-title" onClose={() => setSelected(null)} onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }} onKeyDown={(event) => {
        if (selected === null) return;
        if (event.key === "ArrowRight") { event.preventDefault(); setSelected((selected + 1) % reviews.length); }
        if (event.key === "ArrowLeft") { event.preventDefault(); setSelected((selected - 1 + reviews.length) % reviews.length); }
      }}>
        <div className="review-dialog-inner">
          <div className="review-dialog-header">
            <h2 id="review-dialog-title">{en ? "Testimonial" : "Testimoni"} {review?.number} / {reviews.length}</h2>
            <button className="round" aria-label={en ? "Close" : "Tutup"} onClick={() => dialog.current?.close()}><X size={20} /></button>
          </div>
          {review && <div className="review-expanded"><Image src={review.src} alt={en ? "Original participant testimonial" : "Testimoni asli peserta kelas"} fill sizes="(max-width: 900px) 90vw, 850px" /></div>}
          <div className="review-dialog-controls">
            <button className="round" aria-label={en ? "Previous testimonial" : "Testimoni sebelumnya"} onClick={() => setSelected(((selected ?? 0) - 1 + reviews.length) % reviews.length)}><ArrowLeft size={20} /></button>
            <button className="round" aria-label={en ? "Next testimonial" : "Testimoni berikutnya"} onClick={() => setSelected(((selected ?? 0) + 1) % reviews.length)}><ArrowRight size={20} /></button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
