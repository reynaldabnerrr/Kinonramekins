import { IntentLink } from "sanity/router";
import {
  CheckmarkCircleIcon,
  EditIcon,
  InfoOutlineIcon,
} from "@sanity/icons";
import { formatNumber, KpiCard } from "../Charts.jsx";

export default function SeoTab({ seoAudit }) {
  return (
    <div style={{ display: "grid", gap: "20px" }}>
      <div className="kr-banner">
        <InfoOutlineIcon style={{ fontSize: "19px", flexShrink: 0 }} />
        <div>
          <strong>Google Search Console:</strong> Managed directly via the
          official Google Search Console dashboard after the custom domain is
          purchased and verified. No Search Console API credentials or Google
          Cloud Project are required here.
        </div>
      </div>

      <div className="kr-card" style={{ gap: "14px" }}>
        <div className="kr-section-head">
          <div>
            <h3 className="kr-section-title">
              Technical SEO Content Audit (Live Sanity CMS)
            </h3>
            <p className="kr-section-note">
              Checks metadata completeness, fallbacks, duplicate titles, image
              alt text, and indexing flags across published Sanity documents.
              These are technical hygiene checks, not Google ranking scores.
            </p>
          </div>
          <span className="kr-pill">
            {seoAudit ? `${seoAudit.totalCourses} menus audited` : "Loading…"}
          </span>
        </div>

        {seoAudit && (
          <>
            <div className="kr-kpi-grid">
              <KpiCard
                label="Menus with custom SEO overrides"
                formattedValue={`${seoAudit.customSeoCount} / ${seoAudit.totalCourses}`}
                definition="Optional overrides; menus without custom SEO automatically fall back to menu name, description, and first photo."
              />
              <KpiCard
                label="Missing descriptions"
                formattedValue={formatNumber(seoAudit.missingDescriptions.length)}
                definition="Menus missing a core Indonesian description."
              />
              <KpiCard
                label="Gallery photos missing alt text"
                formattedValue={formatNumber(seoAudit.missingAltCount)}
                definition="Photos without custom alt text automatically fall back to the menu name."
              />
              <KpiCard
                label="Duplicate SEO / menu titles"
                formattedValue={formatNumber(seoAudit.duplicateTitles.length)}
              />
              <KpiCard
                label="Documents marked noIndex"
                formattedValue={formatNumber(seoAudit.noIndexDocs.length)}
              />
            </div>

            <div className="kr-banner">
              <CheckmarkCircleIcon
                style={{ fontSize: "19px", flexShrink: 0 }}
              />
              <div>
                <strong>Sitemap, Robots &amp; Structured Data Readiness:</strong>{" "}
                Dynamic <code>/sitemap.xml</code>, <code>/robots.txt</code>,
                dedicated category pages (<code>/menu/kategori/[slug]</code>),
                and JSON-LD (<code>Organization</code>, <code>WebSite</code>,{" "}
                <code>Product</code>, <code>ItemList</code>,{" "}
                <code>BreadcrumbList</code>, <code>FAQPage</code>) are active.
                Preview deployments stay <code>noindex</code> until{" "}
                <code>SITE_INDEXABLE=true</code> is enabled at launch.
              </div>
            </div>

            {seoAudit.issues.length > 0 ? (
              <div className="kr-table-wrap">
                <table className="kr-table">
                  <thead>
                    <tr>
                      <th>Document</th>
                      <th>Type</th>
                      <th>Technical Check</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {seoAudit.issues.slice(0, 40).map((issue, idx) => (
                      <tr key={`${issue.id}-${issue.label}-${idx}`}>
                        <td style={{ fontWeight: 600 }}>{issue.title}</td>
                        <td>
                          <span className="kr-pill">{issue.type}</span>
                        </td>
                        <td>
                          <span
                            className={`kr-pill ${issue.severity === "warn" ? "kr-pill-warn" : ""}`}
                          >
                            {issue.label}
                          </span>
                        </td>
                        <td className="kr-num">
                          <IntentLink
                            intent="edit"
                            params={{ id: issue.id, type: issue.type }}
                            className="kr-intent-link"
                          >
                            <EditIcon /> Fix in Studio
                          </IntentLink>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="kr-section-note">
                All audited Sanity documents have titles, descriptions, and no
                duplicate SEO titles.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
