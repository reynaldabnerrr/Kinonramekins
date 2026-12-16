import {
  formatNumber,
  HorizontalBarList,
  KpiCard,
  TrendAreaChart,
} from "../Charts.jsx";

export default function TrafficTab({ data }) {
  const {
    summary,
    trend,
    topPages,
    referrers,
    sources,
    campaigns,
    devices,
  } = data;

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <div className="kr-kpi-grid">
        <KpiCard
          label="Estimated unique visitors"
          comparison={summary.estimatedVisitors}
          formattedValue={formatNumber(summary.estimatedVisitors.current)}
          definition="Distinct anonymous browser IDs (estimate only)"
        />
        <KpiCard
          label="Sessions"
          comparison={summary.sessions}
          formattedValue={formatNumber(summary.sessions.current)}
        />
        <KpiCard
          label="Page views"
          comparison={summary.pageViews}
          formattedValue={formatNumber(summary.pageViews.current)}
        />
        <KpiCard
          label="Pages per session"
          formattedValue={summary.avgPagesPerSession.toFixed(2)}
        />
      </div>

      <TrendAreaChart
        title="Visitor, Session & Page View Trends"
        subtitle="Daily breakdown in Asia/Jakarta time"
        data={trend}
        series={[
          { key: "pageViews", label: "Page views", color: "#b86426" },
          { key: "sessions", label: "Sessions", color: "#935025" },
          { key: "visitors", label: "Est. visitors", color: "#1f3a2c" },
        ]}
      />

      <div className="kr-grid-2">
        <HorizontalBarList
          title="Traffic Sources"
          subtitle="Sessions by derived acquisition channel"
          items={sources.map((s) => ({
            label: s.source,
            value: s.sessions,
            meta: `${formatNumber(s.visitors)} est. visitors`,
          }))}
          color="#935025"
        />
        <HorizontalBarList
          title="Device Categories"
          subtitle="Mobile, tablet, and desktop sessions"
          items={devices.map((d) => ({
            label:
              d.deviceCategory.charAt(0).toUpperCase() +
              d.deviceCategory.slice(1),
            value: d.sessions,
            meta: `${formatNumber(d.visitors)} est. visitors`,
          }))}
          color="#1f3a2c"
        />
      </div>

      <div className="kr-grid-2">
        <div className="kr-card">
          <div className="kr-section-head">
            <h3 className="kr-section-title">Most Visited Pages</h3>
          </div>
          {!topPages.length ? (
            <p className="kr-section-note">No page views recorded yet.</p>
          ) : (
            <div className="kr-table-wrap">
              <table className="kr-table">
                <thead>
                  <tr>
                    <th>Path</th>
                    <th className="kr-num">Page views</th>
                    <th className="kr-num">Sessions</th>
                    <th className="kr-num">Est. visitors</th>
                  </tr>
                </thead>
                <tbody>
                  {topPages.map((p) => (
                    <tr key={p.pagePath}>
                      <td>
                        <code>{p.pagePath}</code>
                      </td>
                      <td className="kr-num">{formatNumber(p.pageViews)}</td>
                      <td className="kr-num">{formatNumber(p.sessions)}</td>
                      <td className="kr-num">{formatNumber(p.visitors)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="kr-card">
          <div className="kr-section-head">
            <h3 className="kr-section-title">Referrer Domains</h3>
          </div>
          {!referrers.length ? (
            <p className="kr-section-note">No referrer data recorded yet.</p>
          ) : (
            <div className="kr-table-wrap">
              <table className="kr-table">
                <thead>
                  <tr>
                    <th>Domain</th>
                    <th className="kr-num">Sessions</th>
                    <th className="kr-num">Est. visitors</th>
                  </tr>
                </thead>
                <tbody>
                  {referrers.map((r) => (
                    <tr key={r.referrerDomain}>
                      <td>{r.referrerDomain}</td>
                      <td className="kr-num">{formatNumber(r.sessions)}</td>
                      <td className="kr-num">{formatNumber(r.visitors)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="kr-card">
        <div className="kr-section-head">
          <div>
            <h3 className="kr-section-title">UTM Campaign Performance</h3>
            <p className="kr-section-note">
              Visits arriving with <code>utm_source</code>,{" "}
              <code>utm_medium</code>, or <code>utm_campaign</code>
            </p>
          </div>
        </div>
        {!campaigns.length ? (
          <p className="kr-section-note">
            No UTM-tagged visits recorded in this date range.
          </p>
        ) : (
          <div className="kr-table-wrap">
            <table className="kr-table">
              <thead>
                <tr>
                  <th>Source</th>
                  <th>Medium</th>
                  <th>Campaign</th>
                  <th className="kr-num">Sessions</th>
                  <th className="kr-num">Est. visitors</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map((c, idx) => (
                  <tr
                    key={`${c.utmSource}-${c.utmMedium}-${c.utmCampaign}-${idx}`}
                  >
                    <td>{c.utmSource}</td>
                    <td>{c.utmMedium}</td>
                    <td>{c.utmCampaign}</td>
                    <td className="kr-num">{formatNumber(c.sessions)}</td>
                    <td className="kr-num">{formatNumber(c.visitors)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
