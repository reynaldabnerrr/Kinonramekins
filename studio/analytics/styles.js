export const ANALYTICS_STYLES = `
.kr-analytics-root {
  --kr-bg: #fff9ee;
  --kr-surface: #ffffff;
  --kr-surface-soft: #f4e9d6;
  --kr-ink: #110d0b;
  --kr-ink-soft: #624a4a;
  --kr-line: rgba(36, 18, 13, 0.16);
  --kr-accent: #935025;
  --kr-accent-warm: #b86426;
  --kr-green: #1f3a2c;
  --kr-green-soft: #e3ebe4;
  --kr-red: #941e1b;
  --kr-red-soft: #fae6e5;
  --kr-gold-soft: #f4e8d1;
  background: var(--kr-bg);
  color: var(--kr-ink);
  min-height: 100%;
  padding: clamp(16px, 2.5vw, 32px);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  box-sizing: border-box;
}

.kr-analytics-root[data-theme="dark"] {
  --kr-bg: #15100d;
  --kr-surface: #1e1713;
  --kr-surface-soft: #2a201b;
  --kr-ink: #fff9ee;
  --kr-ink-soft: #ccb9aa;
  --kr-line: rgba(255, 249, 238, 0.14);
  --kr-accent: #e0965e;
  --kr-accent-warm: #d48348;
  --kr-green: #86efac;
  --kr-green-soft: rgba(31, 58, 44, 0.45);
  --kr-red: #fca5a5;
  --kr-red-soft: rgba(148, 30, 27, 0.35);
  --kr-gold-soft: rgba(244, 232, 209, 0.12);
}

.kr-analytics-wrap {
  max-width: 1360px;
  margin: 0 auto;
  display: grid;
  gap: 20px;
}

.kr-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--kr-line);
}

.kr-brand-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.kr-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 99px;
  background: var(--kr-ink);
  color: var(--kr-bg);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.kr-tz-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 11px;
  border-radius: 99px;
  border: 1px solid var(--kr-line);
  background: var(--kr-surface);
  color: var(--kr-ink-soft);
  font-size: 12px;
  font-weight: 600;
}

.kr-title {
  margin: 8px 0 4px;
  font-size: clamp(22px, 2.4vw, 30px);
  font-weight: 700;
  letter-spacing: -0.025em;
  line-height: 1.15;
}

.kr-subtitle {
  margin: 0;
  color: var(--kr-ink-soft);
  font-size: 14px;
  line-height: 1.45;
}

.kr-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.kr-presets {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 4px;
  border-radius: 99px;
  background: var(--kr-surface-soft);
  border: 1px solid var(--kr-line);
}

.kr-preset-btn {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--kr-ink);
  padding: 7px 13px;
  border-radius: 99px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.kr-preset-btn:hover {
  background: var(--kr-surface);
}

.kr-preset-btn[aria-pressed="true"] {
  background: var(--kr-ink);
  color: var(--kr-bg);
}

.kr-date-inputs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.kr-date-input {
  padding: 7px 11px;
  border-radius: 99px;
  border: 1px solid var(--kr-line);
  background: var(--kr-surface);
  color: var(--kr-ink);
  font-size: 13px;
}

.kr-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 15px;
  border-radius: 99px;
  border: 1px solid var(--kr-line);
  background: var(--kr-surface);
  color: var(--kr-ink);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  transition: background 0.15s ease, border-color 0.15s ease;
}

.kr-btn:hover:not(:disabled) {
  background: var(--kr-surface-soft);
  border-color: var(--kr-ink);
}

.kr-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.kr-btn-primary {
  background: var(--kr-ink);
  color: var(--kr-bg);
  border-color: var(--kr-ink);
}

.kr-btn-primary:hover:not(:disabled) {
  background: var(--kr-accent);
  border-color: var(--kr-accent);
  color: #fff9ee;
}

.kr-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--kr-line);
}

.kr-tab {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 16px;
  border-radius: 99px;
  border: 1px solid var(--kr-line);
  background: var(--kr-surface);
  color: var(--kr-ink);
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.kr-tab:hover {
  background: var(--kr-surface-soft);
}

.kr-tab[aria-selected="true"] {
  background: var(--kr-ink);
  color: var(--kr-bg);
  border-color: var(--kr-ink);
}

.kr-meta-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 12.5px;
  color: var(--kr-ink-soft);
}

.kr-kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 14px;
}

.kr-card {
  background: var(--kr-surface);
  border: 1px solid var(--kr-line);
  border-radius: 16px;
  padding: 18px;
  display: grid;
  gap: 10px;
}

.kr-card-soft {
  background: var(--kr-surface-soft);
}

.kr-kpi-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.kr-kpi-label {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--kr-ink-soft);
}

.kr-kpi-value {
  font-size: clamp(22px, 2.2vw, 28px);
  font-weight: 700;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
  line-height: 1.15;
}

.kr-kpi-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--kr-ink-soft);
}

.kr-delta {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 99px;
  font-size: 11.5px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.kr-delta[data-dir="up"] {
  background: var(--kr-green-soft);
  color: var(--kr-green);
}

.kr-delta[data-dir="down"] {
  background: var(--kr-red-soft);
  color: var(--kr-red);
}

.kr-delta[data-dir="flat"],
.kr-delta[data-dir="new"] {
  background: var(--kr-gold-soft);
  color: var(--kr-accent);
}

.kr-grid-2 {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr));
  gap: 16px;
}

.kr-section-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.kr-section-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.015em;
}

.kr-section-note {
  margin: 0;
  font-size: 12.5px;
  color: var(--kr-ink-soft);
  line-height: 1.45;
}

.kr-banner {
  padding: 14px 16px;
  border-radius: 14px;
  border: 1px solid var(--kr-line);
  background: var(--kr-surface-soft);
  display: flex;
  align-items: flex-start;
  gap: 12px;
  font-size: 13.5px;
  line-height: 1.5;
}

.kr-banner-warn {
  background: var(--kr-gold-soft);
}

.kr-banner-err {
  background: var(--kr-red-soft);
}

.kr-table-wrap {
  width: 100%;
  overflow-x: auto;
}

.kr-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13.5px;
}

.kr-table th {
  text-align: left;
  padding: 10px 10px;
  font-size: 11.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--kr-ink-soft);
  border-bottom: 1px solid var(--kr-line);
  white-space: nowrap;
}

.kr-table td {
  padding: 11px 10px;
  border-bottom: 1px solid var(--kr-line);
  vertical-align: middle;
}

.kr-table tr:last-child td {
  border-bottom: 0;
}

.kr-num {
  text-align: right;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.kr-prod-cell {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 210px;
}

.kr-thumb {
  width: 40px;
  height: 44px;
  border-radius: 8px;
  object-fit: cover;
  background: var(--kr-surface-soft);
  flex-shrink: 0;
}

.kr-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 99px;
  font-size: 11.5px;
  font-weight: 600;
  background: var(--kr-surface-soft);
  color: var(--kr-ink);
  white-space: nowrap;
}

.kr-pill-green {
  background: var(--kr-green-soft);
  color: var(--kr-green);
}

.kr-pill-warn {
  background: var(--kr-gold-soft);
  color: var(--kr-accent);
}

.kr-pill-red {
  background: var(--kr-red-soft);
  color: var(--kr-red);
}

.kr-bars {
  display: grid;
  gap: 12px;
}

.kr-bar-row {
  display: grid;
  gap: 5px;
}

.kr-bar-meta {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 13px;
}

.kr-bar-track {
  height: 8px;
  border-radius: 99px;
  background: var(--kr-surface-soft);
  overflow: hidden;
}

.kr-bar-fill {
  height: 100%;
  border-radius: 99px;
  background: var(--kr-accent);
  transition: width 0.3s ease;
}

.kr-skeleton {
  height: 92px;
  border-radius: 16px;
  background: linear-gradient(90deg, var(--kr-surface-soft) 0%, var(--kr-surface) 50%, var(--kr-surface-soft) 100%);
  background-size: 200% 100%;
  animation: kr-shimmer 1.5s infinite linear;
}

@keyframes kr-shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.kr-chart-box {
  width: 100%;
  overflow: hidden;
}

.kr-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  font-size: 12.5px;
  color: var(--kr-ink-soft);
}

.kr-legend-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.kr-legend-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.kr-intent-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 10px;
  border-radius: 99px;
  border: 1px solid var(--kr-line);
  background: var(--kr-surface);
  color: var(--kr-ink);
  font-size: 12px;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
}

.kr-intent-link:hover {
  background: var(--kr-ink);
  color: var(--kr-bg);
}

@media (max-width: 720px) {
  .kr-presets {
    border-radius: 14px;
  }
  .kr-kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (prefers-reduced-motion: reduce) {
  .kr-skeleton {
    animation: none;
  }
  .kr-bar-fill,
  .kr-btn,
  .kr-tab,
  .kr-preset-btn {
    transition: none;
  }
}
`;
