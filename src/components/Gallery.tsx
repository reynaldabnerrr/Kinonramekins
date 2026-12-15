"use client";
import { useState } from "react";
import Image from "next/image";
export default function Gallery({
  images,
  name,
}: {
  images: string[];
  name: string;
}) {
  const [current, select] = useState(0);
  return (
    <div className="gallery">
      <div>
        <Image
          fill
          src={images[current]}
          alt={name}
          priority
          sizes="(max-width:720px) 92vw,46vw"
        />
      </div>
      {images.length > 1 && (
        <div>
          {images.map((url, i) => (
            <button
              key={url + i}
              onClick={() => select(i)}
              aria-pressed={i === current}
              aria-label={name + " " + (i + 1)}
            >
              <Image alt="" width={76} height={76} src={url} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
