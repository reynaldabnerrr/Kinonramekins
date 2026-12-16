-- Kinonramekins first-party analytics schema for Cloudflare D1
-- Retention target: 180 days for raw events (pruned incrementally),
-- with daily event count rollups retained for fast trend queries.

CREATE TABLE IF NOT EXISTS analytics_events (
  event_id TEXT PRIMARY KEY,
  event_name TEXT NOT NULL,
  occurred_at INTEGER NOT NULL,
  event_date TEXT NOT NULL,
  session_id TEXT NOT NULL,
  visitor_id TEXT NOT NULL,
  page_path TEXT NOT NULL,
  product_id TEXT,
  category_id TEXT,
  bundle_id TEXT,
  quantity INTEGER NOT NULL DEFAULT 1,
  referrer_domain TEXT,
  acquisition_source TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  device_category TEXT,
  placement TEXT,
  language TEXT,
  meta_json TEXT
);

CREATE INDEX IF NOT EXISTS idx_events_date_name
  ON analytics_events (event_date, event_name);

CREATE INDEX IF NOT EXISTS idx_events_date_visitor
  ON analytics_events (event_date, visitor_id);

CREATE INDEX IF NOT EXISTS idx_events_date_session
  ON analytics_events (event_date, session_id);

CREATE INDEX IF NOT EXISTS idx_events_date_product
  ON analytics_events (event_date, product_id, event_name);

CREATE INDEX IF NOT EXISTS idx_events_date_category
  ON analytics_events (event_date, category_id, event_name);

CREATE INDEX IF NOT EXISTS idx_events_occurred_at
  ON analytics_events (occurred_at);

CREATE TABLE IF NOT EXISTS analytics_daily_summary (
  event_date TEXT NOT NULL,
  event_name TEXT NOT NULL,
  event_count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (event_date, event_name)
);
