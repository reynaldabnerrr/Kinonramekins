import { useState } from "react";
import {
  InfoOutlineIcon,
  RefreshIcon,
  WarningOutlineIcon,
} from "@sanity/icons";

export function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(Math.round(value || 0));
}

export function formatPercent(value) {
  return `${(Number(value) || 0).toFixed(1)}%`;
}

export function formatDuration(seconds) {
  const s = Math.max(0, Math.round(seconds || 0));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  if (mins === 0) return `${rem}s`;
  return `${mins}m ${rem}s`;
}

export function formatShortDate(isoDate) {
  if (!isoDate || isoDate.length < 10) return isoDate;
  const [, month, day] = isoDate.split("-");
  return `${day}/${month}`;
}

export function KpiCard({ label, comparison, formattedValue, definition }) {
  const dir = comparison?.direction ?? "flat";
  const pct = comparison?.changePercent;
  const deltaText =
    dir === "new"
      ? "New baseline"
      : pct === null || pct === undefined
        ? "0.0%"
        : `${pct > 0 ? "+" : ""}${pct.toFixed(1)}%`;

  return (
    <div className="kr-card">
      <div className="kr-kpi-top">
        <span className="kr-kpi-label">{label}</span>
        {definition && (
          <span title={definition} style={{ color: "var(--kr-ink-soft)" }}>
            <InfoOutlineIcon />
          </span>
        )}
      </div>
      <div className="kr-kpi-value">{formattedValue}</div>
      {comparison && (
        <div className="kr-kpi-foot">
          <span className="kr-delta" data-dir={dir}>
            {deltaText}
          </span>
          <span>vs prev ({formatNumber(comparison.previous)})</span>
        </div>
      )}
    </div>
  );
}

export function TrendAreaChart({
  title,
  subtitle,
  data,
  series,
  height = 240,
}) {
  const [hoverIdx, setHoverIdx] = useState(null);

  if (!data?.length) {
    return (
      <div className="kr-card">
        <div className="kr-section-head">
          <h3 className="kr-section-title">{title}</h3>
        </div>
        <p className="kr-section-note">
          No daily trend points recorded for the selected date range.
        </p>
      </div>
    );
  }

  const width = 760;
  const padLeft = 44;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxVal = Math.max(
    1,
    ...data.flatMap((row) => series.map((s) => Number(row[s.key]) || 0)),
  );

  const getX = (idx) => {
    if (data.length === 1) return padLeft + plotW / 2;
    return padLeft + (idx / (data.length - 1)) * plotW;
  };
  const getY = (val) => padTop + plotH - (val / maxVal) * plotH;

  const gridSteps = [0, 0.25, 0.5, 0.75, 1];
  const labelIndices =
    data.length <= 6
      ? data.map((_, i) => i)
      : [
          0,
          Math.floor((data.length - 1) * 0.33),
          Math.floor((data.length - 1) * 0.66),
          data.length - 1,
        ];

  const activePoint =
    hoverIdx !== null && data[hoverIdx] ? data[hoverIdx] : null;

  return (
    <div className="kr-card">
      <div className="kr-section-head">
        <div>
          <h3 className="kr-section-title">{title}</h3>
          {subtitle && <p className="kr-section-note">{subtitle}</p>}
        </div>
        <div className="kr-legend">
          {series.map((s) => (
            <span key={s.key} className="kr-legend-item">
              <span
                className="kr-legend-dot"
                style={{ background: s.color }}
              />
              {s.label}
            </span>
          ))}
        </div>
      </div>

      {activePoint && (
        <div
          className="kr-meta-bar"
          style={{
            padding: "6px 12px",
            borderRadius: "10px",
            background: "var(--kr-surface-soft)",
          }}
        >
          <strong>{activePoint.date}</strong>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
            {series.map((s) => (
              <span key={s.key}>
                {s.label}:{" "}
                <strong>{formatNumber(activePoint[s.key] || 0)}</strong>
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="kr-chart-box">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          style={{ width: "100%", height: "auto", display: "block" }}
          role="img"
          aria-label={title}
          onMouseLeave={() => setHoverIdx(null)}
        >
          {gridSteps.map((ratio) => {
            const y = padTop + plotH * (1 - ratio);
            const val = Math.round(maxVal * ratio);
            return (
              <g key={ratio}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="var(--kr-line)"
                  strokeDasharray={ratio === 0 ? undefined : "3 4"}
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="var(--kr-ink-soft)"
                >
                  {formatNumber(val)}
                </text>
              </g>
            );
          })}

          {series.map((s, sIndex) => {
            const points = data.map((row, idx) => ({
              x: getX(idx),
              y: getY(Number(row[s.key]) || 0),
            }));
            const linePath = points
              .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
              .join(" ");
            const areaPath = `${linePath} L${points[points.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

            return (
              <g key={s.key}>
                {sIndex === 0 && (
                  <path d={areaPath} fill={s.color} fillOpacity="0.1" />
                )}
                <path
                  d={linePath}
                  fill="none"
                  stroke={s.color}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            );
          })}

          {labelIndices.map((idx) => (
            <text
              key={idx}
              x={getX(idx)}
              y={height - 8}
              textAnchor="middle"
              fontSize="11"
              fill="var(--kr-ink-soft)"
            >
              {formatShortDate(data[idx].date)}
            </text>
          ))}

          {data.map((row, idx) => {
            const x = getX(idx);
            const sliceW =
              data.length === 1 ? plotW : plotW / Math.max(1, data.length - 1);
            return (
              <g key={row.date}>
                {hoverIdx === idx && (
                  <line
                    x1={x}
                    y1={padTop}
                    x2={x}
                    y2={padTop + plotH}
                    stroke="var(--kr-ink-soft)"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                  />
                )}
                <rect
                  x={Math.max(padLeft, x - sliceW / 2)}
                  y={padTop}
                  width={sliceW}
                  height={plotH}
                  fill="transparent"
                  onMouseEnter={() => setHoverIdx(idx)}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export function HorizontalBarList({
  title,
  subtitle,
  items,
  emptyText = "No records for this date range.",
  color = "var(--kr-accent)",
}) {
  const max = Math.max(1, ...(items ?? []).map((i) => i.value));

  return (
    <div className="kr-card">
      <div className="kr-section-head">
        <div>
          <h3 className="kr-section-title">{title}</h3>
          {subtitle && <p className="kr-section-note">{subtitle}</p>}
        </div>
      </div>
      {!items?.length ? (
        <p className="kr-section-note">{emptyText}</p>
      ) : (
        <div className="kr-bars">
          {items.map((item) => (
            <div key={item.label} className="kr-bar-row">
              <div className="kr-bar-meta">
                <span>{item.label}</span>
                <span style={{ fontVariantNumeric: "tabular-nums" }}>
                  <strong>{item.formattedValue ?? formatNumber(item.value)}</strong>
                  {item.meta ? ` · ${item.meta}` : ""}
                </span>
              </div>
              <div className="kr-bar-track">
                <div
                  className="kr-bar-fill"
                  style={{
                    width: `${Math.max(2, Math.round((item.value / max) * 100))}%`,
                    background: color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function LoadingGrid() {
  return (
    <div style={{ display: "grid", gap: "16px" }}>
      <div className="kr-kpi-grid">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="kr-skeleton" />
        ))}
      </div>
      <div className="kr-skeleton" style={{ height: "250px" }} />
    </div>
  );
}

export function DisconnectedState({ d1, onRetry }) {
  return (
    <div className="kr-card" style={{ gap: "14px" }}>
      <div className="kr-banner kr-banner-warn">
        <WarningOutlineIcon style={{ fontSize: "20px", flexShrink: 0 }} />
        <div>
          <strong>
            {!d1?.bound
              ? "Cloudflare D1 database is not bound yet"
              : "Cloudflare D1 analytics tables are not migrated yet"}
          </strong>
          <p style={{ margin: "6px 0 0" }}>
            First-party analytics uses Cloudflare D1 (binding{" "}
            <code>{d1?.bindingName || "ANALYTICS_DB"}</code>, database{" "}
            <code>{d1?.databaseName || "kinonramekins-analytics"}</code>) with
            zero external Google Cloud credentials.
          </p>
        </div>
      </div>

      <div style={{ display: "grid", gap: "8px", fontSize: "13.5px" }}>
        <strong>Checklist:</strong>
        <ul style={{ margin: 0, paddingLeft: "20px", display: "grid", gap: "6px" }}>
          <li>
            D1 Binding (<code>ANALYTICS_DB</code>) —{" "}
            {d1?.bound ? (
              <span className="kr-pill kr-pill-green">Connected</span>
            ) : (
              <span className="kr-pill kr-pill-warn">Missing binding</span>
            )}
          </li>
          <li>
            Schema Migration (<code>migrations/0001_analytics_schema.sql</code>) —{" "}
            {d1?.schemaReady ? (
              <span className="kr-pill kr-pill-green">Applied</span>
            ) : (
              <span className="kr-pill kr-pill-warn">Not applied</span>
            )}
          </li>
          <li>
            Local dev: run <code>npm run analytics:migrate:local</code> before
            starting <code>npm run dev</code>.
          </li>
          <li>
            Production: create the D1 database in Cloudflare, add its{" "}
            <code>database_id</code> to <code>wrangler.jsonc</code>, and apply
            remote migrations.
          </li>
        </ul>
      </div>

      <p className="kr-section-note">
        You can still use the <strong>Organic Search / SEO</strong> tab right
        now to run live technical SEO checks on your Sanity catalog.
      </p>

      <div>
        <button type="button" className="kr-btn" onClick={onRetry}>
          <RefreshIcon /> Check connection again
        </button>
      </div>
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  return (
    <div className="kr-banner kr-banner-err">
      <WarningOutlineIcon style={{ fontSize: "20px", flexShrink: 0 }} />
      <div style={{ flex: 1 }}>
        <strong>Unable to load analytics report</strong>
        <p style={{ margin: "4px 0 10px" }}>{message}</p>
        {onRetry && (
          <button type="button" className="kr-btn" onClick={onRetry}>
            <RefreshIcon /> Retry
          </button>
        )}
      </div>
    </div>
  );
}
