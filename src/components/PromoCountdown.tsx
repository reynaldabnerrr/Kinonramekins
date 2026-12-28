"use client";

import { useSyncExternalStore } from "react";
import { getPromoCountdown, type PromoCountdown } from "@/lib/promo";

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function subscribeSecond(onChange: () => void) {
  let timer = 0;
  const start = () => {
    window.clearInterval(timer);
    if (document.hidden) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    timer = window.setInterval(onChange, reduced ? 30_000 : 1_000);
  };
  const onVisibility = () => {
    if (!document.hidden) onChange();
    start();
  };
  start();
  document.addEventListener("visibilitychange", onVisibility);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}

function secondSnapshot() {
  return Math.floor(Date.now() / 1000) * 1000;
}

function serverSnapshot() {
  return null;
}

export function usePromoClock(): number | null {
  return useSyncExternalStore(subscribeSecond, secondSnapshot, serverSnapshot);
}

export function PromoCountdownView({
  countdown,
  variant = "tiles",
}: {
  countdown: PromoCountdown;
  variant?: "tiles" | "compact";
}) {
  if (countdown.expired) {
    return null;
  }

  if (variant === "compact") {
    return (
      <span
        className="promo-bar-timer"
        aria-label={`Sisa waktu ${countdown.days} hari ${countdown.hours} jam ${countdown.minutes} menit`}
      >
        {countdown.days > 0 && (
          <>
            <span>{countdown.days}h</span>
            <span className="promo-timer-sep" aria-hidden="true">
              ·
            </span>
          </>
        )}
        <span>{pad(countdown.hours)}j</span>
        <span className="promo-timer-sep" aria-hidden="true">
          :
        </span>
        <span>{pad(countdown.minutes)}m</span>
        <span className="promo-timer-sep" aria-hidden="true">
          :
        </span>
        <span>{pad(countdown.seconds)}d</span>
      </span>
    );
  }

  const units = [
    { value: pad(countdown.days), label: "Hari" },
    { value: pad(countdown.hours), label: "Jam" },
    { value: pad(countdown.minutes), label: "Menit" },
    { value: pad(countdown.seconds), label: "Detik" },
  ];

  return (
    <div
      className="promo-countdown-grid"
      role="timer"
      aria-live="off"
      aria-label={`Sisa waktu promo ${countdown.days} hari ${countdown.hours} jam ${countdown.minutes} menit`}
    >
      {units.map((unit, index) => (
        <div className="promo-countdown-unit" key={unit.label}>
          <span className="promo-countdown-num">{unit.value}</span>
          <span className="promo-countdown-label">{unit.label}</span>
          {index < units.length - 1 && (
            <span className="promo-countdown-colon" aria-hidden="true">
              :
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

export default function PromoCountdownLive({
  variant = "tiles",
  preview = false,
}: {
  variant?: "tiles" | "compact";
  preview?: boolean;
}) {
  const now = usePromoClock();
  if (now === null) return null;
  const countdown = getPromoCountdown(now);
  if (countdown.expired) {
    if (!preview) return null;
    return (
      <span className="promo-countdown-expired">
        Promo telah berakhir (pratinjau)
      </span>
    );
  }
  return <PromoCountdownView countdown={countdown} variant={variant} />;
}
