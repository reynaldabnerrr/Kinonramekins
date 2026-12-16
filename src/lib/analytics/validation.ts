import type {
  AnalyticsSection,
  DatePreset,
  MetricComparison,
  ResolvedDateRange,
} from "./types";

const VALID_SECTIONS = new Set<AnalyticsSection>([
  "overview",
  "traffic",
  "products",
  "categories",
  "behavior",
  "whatsapp",
  "seo",
]);

const VALID_PRESETS = new Set<DatePreset>([
  "today",
  "yesterday",
  "7d",
  "30d",
  "90d",
  "custom",
]);

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MAX_CUSTOM_RANGE_DAYS = 366;

export function getReportingTimezone(): string {
  return process.env.ANALYTICS_REPORTING_TIMEZONE?.trim() || "Asia/Jakarta";
}

function formatDateInTimezone(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const year = parts.find((p) => p.type === "year")?.value ?? "1970";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

function parseIsoDateUtc(isoDate: string): Date | null {
  if (!DATE_PATTERN.test(isoDate)) return null;
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== m - 1 ||
    dt.getUTCDate() !== d
  ) {
    return null;
  }
  return dt;
}

function shiftIsoDate(isoDate: string, deltaDays: number): string {
  const dt = parseIsoDateUtc(isoDate)!;
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return dt.toISOString().slice(0, 10);
}

function diffDaysInclusive(startIso: string, endIso: string): number {
  const a = parseIsoDateUtc(startIso)!.getTime();
  const b = parseIsoDateUtc(endIso)!.getTime();
  return Math.round((b - a) / 86_400_000) + 1;
}

export function validateSection(raw: string | null): AnalyticsSection | null {
  if (!raw) return "overview";
  const normalized = raw.trim().toLowerCase() as AnalyticsSection;
  return VALID_SECTIONS.has(normalized) ? normalized : null;
}

export function resolveDateRange({
  preset: rawPreset,
  startDate: rawStart,
  endDate: rawEnd,
  timezone = getReportingTimezone(),
}: {
  preset: string | null;
  startDate: string | null;
  endDate: string | null;
  timezone?: string;
}): { ok: true; range: ResolvedDateRange } | { ok: false; message: string } {
  const preset = (rawPreset?.trim().toLowerCase() || "30d") as DatePreset;
  if (!VALID_PRESETS.has(preset)) {
    return { ok: false, message: "Invalid date preset." };
  }

  const today = formatDateInTimezone(new Date(), timezone);
  let startDate: string;
  let endDate: string;

  switch (preset) {
    case "today":
      startDate = today;
      endDate = today;
      break;
    case "yesterday": {
      const yest = shiftIsoDate(today, -1);
      startDate = yest;
      endDate = yest;
      break;
    }
    case "7d":
      endDate = today;
      startDate = shiftIsoDate(today, -6);
      break;
    case "30d":
      endDate = today;
      startDate = shiftIsoDate(today, -29);
      break;
    case "90d":
      endDate = today;
      startDate = shiftIsoDate(today, -89);
      break;
    case "custom": {
      if (!rawStart || !rawEnd) {
        return {
          ok: false,
          message: "Custom date range requires startDate and endDate.",
        };
      }
      const parsedStart = parseIsoDateUtc(rawStart);
      const parsedEnd = parseIsoDateUtc(rawEnd);
      if (!parsedStart || !parsedEnd) {
        return {
          ok: false,
          message: "Dates must use valid YYYY-MM-DD format.",
        };
      }
      if (rawStart > rawEnd) {
        return {
          ok: false,
          message: "startDate cannot be after endDate.",
        };
      }
      if (rawEnd > today) {
        return {
          ok: false,
          message: "endDate cannot be in the future.",
        };
      }
      const span = diffDaysInclusive(rawStart, rawEnd);
      if (span > MAX_CUSTOM_RANGE_DAYS) {
        return {
          ok: false,
          message: `Custom range cannot exceed ${MAX_CUSTOM_RANGE_DAYS} days.`,
        };
      }
      startDate = rawStart;
      endDate = rawEnd;
      break;
    }
  }

  const days = diffDaysInclusive(startDate, endDate);
  const previousEndDate = shiftIsoDate(startDate, -1);
  const previousStartDate = shiftIsoDate(previousEndDate, -(days - 1));

  return {
    ok: true,
    range: {
      preset,
      startDate,
      endDate,
      previousStartDate,
      previousEndDate,
      days,
      timezone,
    },
  };
}

export function compareMetric(
  current: number,
  previous: number,
): MetricComparison {
  if (previous === 0) {
    if (current === 0) {
      return { current: 0, previous: 0, changePercent: 0, direction: "flat" };
    }
    return { current, previous: 0, changePercent: null, direction: "new" };
  }
  const changePercent = ((current - previous) / previous) * 100;
  const rounded = Math.round(changePercent * 10) / 10;
  return {
    current,
    previous,
    changePercent: rounded,
    direction: rounded > 0 ? "up" : rounded < 0 ? "down" : "flat",
  };
}
