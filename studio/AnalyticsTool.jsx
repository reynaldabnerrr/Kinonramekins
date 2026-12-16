import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useClient, useColorSchemeValue } from "sanity";
import {
  ActivityIcon,
  BarChartIcon,
  CommentIcon,
  PackageIcon,
  RefreshIcon,
  SearchIcon,
  TagIcon,
  TrendUpwardIcon,
  WarningOutlineIcon,
} from "@sanity/icons";
import { ANALYTICS_STYLES } from "./analytics/styles.js";
import {
  DisconnectedState,
  ErrorBanner,
  LoadingGrid,
} from "./analytics/Charts.jsx";

const OverviewTab = lazy(() => import("./analytics/tabs/OverviewTab.jsx"));
const TrafficTab = lazy(() => import("./analytics/tabs/TrafficTab.jsx"));
const ProductsTab = lazy(() => import("./analytics/tabs/ProductsTab.jsx"));
const CategoriesTab = lazy(() => import("./analytics/tabs/CategoriesTab.jsx"));
const BehaviorTab = lazy(() => import("./analytics/tabs/BehaviorTab.jsx"));
const WhatsAppTab = lazy(() => import("./analytics/tabs/WhatsAppTab.jsx"));
const SeoTab = lazy(() => import("./analytics/tabs/SeoTab.jsx"));

const TABS = [
  { id: "overview", label: "Overview", icon: BarChartIcon },
  { id: "traffic", label: "Traffic", icon: TrendUpwardIcon },
  { id: "products", label: "Products", icon: PackageIcon },
  { id: "categories", label: "Categories", icon: TagIcon },
  { id: "behavior", label: "Customer Behavior", icon: ActivityIcon },
  { id: "whatsapp", label: "WhatsApp", icon: CommentIcon },
  { id: "seo", label: "Organic Search / SEO", icon: SearchIcon },
];

const PRESETS = [
  { id: "today", label: "Today" },
  { id: "yesterday", label: "Yesterday" },
  { id: "7d", label: "Last 7 days" },
  { id: "30d", label: "Last 30 days" },
  { id: "90d", label: "Last 90 days" },
  { id: "custom", label: "Custom" },
];

function resolveAnalyticsApiUrl() {
  let configured = "";
  try {
    configured = process.env.SANITY_STUDIO_ANALYTICS_API_URL?.trim() || "";
  } catch {
    configured = "";
  }
  if (configured) return configured.replace(/\/+$/, "");
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") {
      return "http://localhost:3000/api/analytics";
    }
  }
  return "https://kinonramekins.reynaldabnertananda.workers.dev/api/analytics";
}

function formatDateIso(date) {
  return date.toISOString().slice(0, 10);
}

function buildSeoAudit(docs) {
  const courses = docs.courses ?? [];
  const categories = docs.categories ?? [];
  const storefront = docs.storefront;

  const issues = [];
  const missingDescriptions = [];
  const noIndexDocs = [];
  let missingAltCount = 0;
  let customSeoCount = 0;

  const titleCounts = new Map();
  const trackTitle = (title) => {
    const norm = (title || "").trim().toLowerCase();
    if (!norm) return;
    titleCounts.set(norm, (titleCounts.get(norm) || 0) + 1);
  };

  for (const c of courses) {
    const effectiveTitle = c.seo?.title?.trim() || c.name;
    trackTitle(effectiveTitle);

    if (c.seo?.title?.trim() || c.seo?.description?.trim() || c.seo?.image) {
      customSeoCount += 1;
    }
    if (!c.description?.trim()) {
      missingDescriptions.push(c);
      issues.push({
        id: c._id,
        type: "course",
        title: c.name || c._id,
        label: "Missing Indonesian description",
        severity: "warn",
      });
    }
    if (!c.descriptionEn?.trim()) {
      issues.push({
        id: c._id,
        type: "course",
        title: c.name || c._id,
        label: "Missing English description",
        severity: "info",
      });
    }
    const gallery = Array.isArray(c.gallery) ? c.gallery : [];
    const missingAlts = gallery.filter((g) => !g?.alt?.trim()).length;
    if (missingAlts > 0) {
      missingAltCount += missingAlts;
    }
    if (c.seo?.noIndex) {
      noIndexDocs.push(c);
      issues.push({
        id: c._id,
        type: "course",
        title: c.name || c._id,
        label: "Marked noindex in SEO settings",
        severity: "warn",
      });
    }
  }

  for (const cat of categories) {
    const effectiveTitle = cat.seo?.title?.trim() || cat.name;
    trackTitle(effectiveTitle);
    if (cat.seo?.noIndex) {
      noIndexDocs.push(cat);
      issues.push({
        id: cat._id,
        type: "category",
        title: cat.name || cat._id,
        label: "Category marked noindex",
        severity: "warn",
      });
    }
  }

  const duplicateTitles = [];
  for (const [title, count] of titleCounts.entries()) {
    if (count > 1) {
      duplicateTitles.push(title);
    }
  }

  if (storefront && !storefront.seo?.description?.trim()) {
    issues.push({
      id: "storefront",
      type: "storefront",
      title: "Beranda & pengaturan toko",
      label: "Using default homepage meta description (custom override optional)",
      severity: "info",
    });
  }

  const hasStorefrontSeo = Boolean(
    storefront?.seo?.title?.trim() ||
      storefront?.seo?.description?.trim() ||
      storefront?.seo?.image,
  );
  const categorySeoCount = categories.filter(
    (cat) => cat.seo?.title?.trim() || cat.seo?.description?.trim() || cat.seo?.image,
  ).length;

  return {
    totalCourses: courses.length,
    totalCategories: categories.length,
    customSeoCount,
    categorySeoCount,
    hasStorefrontSeo,
    missingDescriptions,
    missingAltCount,
    duplicateTitles,
    noIndexDocs,
    issues,
  };
}

export default function AnalyticsTool() {
  const client = useClient({ apiVersion: "2025-02-19" });
  const scheme = useColorSchemeValue();

  const [activeTab, setActiveTab] = useState("overview");
  const [preset, setPreset] = useState("30d");
  const todayStr = useMemo(() => formatDateIso(new Date()), []);
  const weekAgoStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return formatDateIso(d);
  }, []);
  const [customStart, setCustomStart] = useState(weekAgoStr);
  const [customEnd, setCustomEnd] = useState(todayStr);

  const [reports, setReports] = useState({});
  const [loadingKey, setLoadingKey] = useState(null);
  const [errorByKey, setErrorByKey] = useState({});
  const [catalogDocs, setCatalogDocs] = useState(null);
  const [catalogError, setCatalogError] = useState(null);

  const reportsRef = useRef(reports);
  reportsRef.current = reports;

  const apiBase = useMemo(() => resolveAnalyticsApiUrl(), []);

  useEffect(() => {
    let cancelled = false;
    client
      .withConfig({ perspective: "published" })
      .fetch(
        `{
          "courses": *[_type == "course"] | order(position asc, name asc) {
            _id,
            name,
            kind,
            price,
            "slug": slug.current,
            "category": category->name,
            "thumb": gallery[0].asset->url,
            description,
            descriptionEn,
            "gallery": gallery[]{ "alt": alt },
            seo
          },
          "categories": *[_type == "category"] | order(position asc, name asc) {
            _id, name, slug, seo
          },
          "storefront": *[_id == "storefront"][0] {
            _id, seo
          }
        }`,
      )
      .then((res) => {
        if (!cancelled) setCatalogDocs(res);
      })
      .catch((err) => {
        if (!cancelled)
          setCatalogError(
            err instanceof Error ? err.message : "Failed to load CMS catalog.",
          );
      });
    return () => {
      cancelled = true;
    };
  }, [client]);

  const catalogMap = useMemo(() => {
    const map = new Map();
    for (const c of catalogDocs?.courses ?? []) {
      if (c.slug) map.set(c.slug, c);
    }
    return map;
  }, [catalogDocs]);

  const seoAudit = useMemo(
    () => (catalogDocs ? buildSeoAudit(catalogDocs) : null),
    [catalogDocs],
  );

  const rangeKey =
    preset === "custom" ? `custom:${customStart}:${customEnd}` : preset;
  const currentKey = `${activeTab}:${rangeKey}`;

  const loadSection = useCallback(
    async (section, forceRefresh = false) => {
      const key = `${section}:${rangeKey}`;
      if (!forceRefresh && reportsRef.current[key]) return;

      const token = client.config().token;
      if (!token) {
        setErrorByKey((prev) => ({
          ...prev,
          [key]:
            "Sanity Studio user session token is unavailable. Please sign out and sign back into Studio to authenticate analytics requests.",
        }));
        return;
      }

      setLoadingKey(key);
      setErrorByKey((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });

      try {
        const params = new URLSearchParams({ section, preset });
        if (preset === "custom") {
          params.set("startDate", customStart);
          params.set("endDate", customEnd);
        }
        if (forceRefresh) {
          params.set("refresh", "1");
        }

        const res = await fetch(`${apiBase}?${params.toString()}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
          cache: "no-store",
        });

        const payload = await res.json().catch(() => null);
        if (!res.ok) {
          throw new Error(
            payload?.error?.message ||
              `Analytics API returned status ${res.status}`,
          );
        }
        if (payload?.status === "error" && payload?.error?.message) {
          throw new Error(payload.error.message);
        }

        setReports((prev) => ({ ...prev, [key]: payload }));
      } catch (err) {
        setErrorByKey((prev) => ({
          ...prev,
          [key]:
            err instanceof Error
              ? err.message
              : "Failed to fetch analytics report.",
        }));
      } finally {
        setLoadingKey((prev) => (prev === key ? null : prev));
      }
    },
    [apiBase, client, customEnd, customStart, preset, rangeKey],
  );

  useEffect(() => {
    if (activeTab === "seo") return;
    if (preset === "custom" && (!customStart || !customEnd || customStart > customEnd)) {
      return;
    }
    void loadSection(activeTab, false);
  }, [activeTab, preset, customStart, customEnd, loadSection]);

  const activeReport = reports[currentKey];
  const activeError = errorByKey[currentKey];
  const isLoading = loadingKey === currentKey && !activeReport;

  return (
    <div
      className="kr-analytics-root"
      data-theme={scheme === "dark" ? "dark" : "light"}
    >
      <style>{ANALYTICS_STYLES}</style>
      <div className="kr-analytics-wrap">
        <header className="kr-header">
          <div>
            <div className="kr-brand-row">
              <span className="kr-eyebrow">Kinonramekins Analytics</span>
              <span className="kr-tz-pill">
                Timezone: {activeReport?.range?.timezone || "Asia/Jakarta"}
              </span>
              <span className="kr-tz-pill">Source: Cloudflare D1</span>
            </div>
            <h1 className="kr-title">Storefront &amp; Catalog Insights</h1>
            <p className="kr-subtitle">
              Track website traffic, menu interest, WhatsApp ordering intent,
              and organic search readiness without leaving Sanity Studio.
            </p>
          </div>

          <div className="kr-controls">
            <div className="kr-presets" role="group" aria-label="Date range">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="kr-preset-btn"
                  aria-pressed={preset === p.id}
                  onClick={() => setPreset(p.id)}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {preset === "custom" && (
              <div className="kr-date-inputs">
                <input
                  type="date"
                  className="kr-date-input"
                  value={customStart}
                  max={customEnd || todayStr}
                  aria-label="Start date"
                  onChange={(e) => setCustomStart(e.target.value)}
                />
                <span>to</span>
                <input
                  type="date"
                  className="kr-date-input"
                  value={customEnd}
                  min={customStart}
                  max={todayStr}
                  aria-label="End date"
                  onChange={(e) => setCustomEnd(e.target.value)}
                />
              </div>
            )}

            <button
              type="button"
              className="kr-btn kr-btn-primary"
              disabled={loadingKey === currentKey || activeTab === "seo"}
              onClick={() => void loadSection(activeTab, true)}
            >
              <RefreshIcon />
              {loadingKey === currentKey ? "Refreshing…" : "Refresh"}
            </button>
          </div>
        </header>

        <nav className="kr-tabs" role="tablist" aria-label="Analytics sections">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                className="kr-tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {activeReport && activeTab !== "seo" && (
          <div className="kr-meta-bar">
            <span>
              Reporting window:{" "}
              <strong>
                {activeReport.range.startDate} → {activeReport.range.endDate}
              </strong>{" "}
              (compared to {activeReport.range.previousStartDate} →{" "}
              {activeReport.range.previousEndDate})
            </span>
            <span>
              Last updated:{" "}
              {new Date(activeReport.fetchedAt).toLocaleString("en-GB", {
                timeZone: activeReport.range.timezone || "Asia/Jakarta",
                dateStyle: "medium",
                timeStyle: "short",
              })}{" "}
              {activeReport.cached ? "· Cached" : "· Live"}
            </span>
          </div>
        )}

        {catalogError && (
          <div className="kr-banner kr-banner-warn">
            <WarningOutlineIcon style={{ fontSize: "19px", flexShrink: 0 }} />
            <div>Could not load Sanity catalog metadata: {catalogError}</div>
          </div>
        )}

        {activeError && activeTab !== "seo" && (
          <ErrorBanner
            message={activeError}
            onRetry={() => void loadSection(activeTab, true)}
          />
        )}

        {isLoading ? (
          <LoadingGrid />
        ) : activeTab === "seo" ? (
          <Suspense fallback={<LoadingGrid />}>
            <SeoTab seoAudit={seoAudit} />
          </Suspense>
        ) : activeReport?.status === "disconnected" ? (
          <DisconnectedState
            d1={activeReport.d1}
            onRetry={() => void loadSection(activeTab, true)}
          />
        ) : activeReport?.data ? (
          <Suspense fallback={<LoadingGrid />}>
            {activeTab === "overview" && (
              <OverviewTab data={activeReport.data} catalogMap={catalogMap} />
            )}
            {activeTab === "traffic" && <TrafficTab data={activeReport.data} />}
            {activeTab === "products" && (
              <ProductsTab data={activeReport.data} catalogMap={catalogMap} />
            )}
            {activeTab === "categories" && (
              <CategoriesTab data={activeReport.data} />
            )}
            {activeTab === "behavior" && (
              <BehaviorTab data={activeReport.data} />
            )}
            {activeTab === "whatsapp" && (
              <WhatsAppTab data={activeReport.data} catalogMap={catalogMap} />
            )}
          </Suspense>
        ) : null}
      </div>
    </div>
  );
}
