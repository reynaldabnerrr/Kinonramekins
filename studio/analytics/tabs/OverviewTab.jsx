import { IntentLink } from "sanity/router";
import { EditIcon } from "@sanity/icons";
import {
  formatNumber,
  HorizontalBarList,
  KpiCard,
  TrendAreaChart,
} from "../Charts.jsx";

export default function OverviewTab({ data, catalogMap }) {
  const {
    kpis,
    trend,
    topProducts,
    topCategories,
    sources,
    metricDefinitions,
  } = data;

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <div className="kr-kpi-grid">
        <KpiCard
          label="Estimated unique visitors"
          comparison={kpis.estimatedVisitors}
          formattedValue={formatNumber(kpis.estimatedVisitors.current)}
          definition={metricDefinitions.visitors}
        />
        <KpiCard
          label="Sessions"
          comparison={kpis.sessions}
          formattedValue={formatNumber(kpis.sessions.current)}
          definition={metricDefinitions.sessions}
        />
        <KpiCard
          label="Page views"
          comparison={kpis.pageViews}
          formattedValue={formatNumber(kpis.pageViews.current)}
        />
        <KpiCard
          label="Product views"
          comparison={kpis.productViews}
          formattedValue={formatNumber(kpis.productViews.current)}
        />
        <KpiCard
          label="Product clicks"
          comparison={kpis.productClicks}
          formattedValue={formatNumber(kpis.productClicks.current)}
        />
        <KpiCard
          label="Add to cart"
          comparison={kpis.addToCart}
          formattedValue={formatNumber(kpis.addToCart.current)}
        />
        <KpiCard
          label="WhatsApp clicks (intent)"
          comparison={kpis.whatsappClicks}
          formattedValue={formatNumber(kpis.whatsappClicks.current)}
          definition={metricDefinitions.whatsappClickRate}
        />
        <KpiCard
          label="WhatsApp click rate"
          comparison={kpis.whatsappClickRate}
          formattedValue={`${kpis.whatsappClickRate.current.toFixed(2)}%`}
          definition={metricDefinitions.whatsappClickRate}
        />
      </div>

      <TrendAreaChart
        title="Traffic & Page View Trend"
        subtitle="Daily estimated visitors, sessions, and page views"
        data={trend}
        series={[
          { key: "pageViews", label: "Page views", color: "#b86426" },
          { key: "sessions", label: "Sessions", color: "#935025" },
          { key: "visitors", label: "Est. visitors", color: "#1f3a2c" },
        ]}
      />

      <div className="kr-grid-2">
        <div className="kr-card">
          <div className="kr-section-head">
            <div>
              <h3 className="kr-section-title">Top Viewed Products</h3>
              <p className="kr-section-note">
                Ranked by product views &amp; clicks (interest, not completed
                sales)
              </p>
            </div>
          </div>
          {!topProducts.length ? (
            <p className="kr-section-note">
              No product interactions recorded in this date range yet.
            </p>
          ) : (
            <div className="kr-table-wrap">
              <table className="kr-table">
                <thead>
                  <tr>
                    <th>Menu</th>
                    <th className="kr-num">Views</th>
                    <th className="kr-num">Clicks</th>
                    <th className="kr-num">Cart</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {topProducts.map((p) => {
                    const doc = catalogMap.get(p.productId);
                    return (
                      <tr key={p.productId}>
                        <td>
                          <div className="kr-prod-cell">
                            {doc?.thumb && (
                              <img
                                className="kr-thumb"
                                src={`${doc.thumb}?w=96&h=104&fit=crop&auto=format`}
                                alt=""
                              />
                            )}
                            <div>
                              <div style={{ fontWeight: 600 }}>
                                {doc?.name || `Menu #${p.productId}`}
                              </div>
                              <div
                                style={{
                                  fontSize: "12px",
                                  color: "var(--kr-ink-soft)",
                                }}
                              >
                                {doc?.category || p.categoryId || "—"}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="kr-num">
                          {formatNumber(p.productViews)}
                        </td>
                        <td className="kr-num">
                          {formatNumber(p.productClicks)}
                        </td>
                        <td className="kr-num">{formatNumber(p.addToCart)}</td>
                        <td className="kr-num">
                          {doc?._id && (
                            <IntentLink
                              intent="edit"
                              params={{ id: doc._id, type: "course" }}
                              className="kr-intent-link"
                            >
                              <EditIcon /> Edit
                            </IntentLink>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div style={{ display: "grid", gap: "16px", alignContent: "start" }}>
          <HorizontalBarList
            title="Top Categories"
            subtitle="Product views & add-to-cart grouped by menu category"
            items={topCategories.map((c) => ({
              label: c.categoryId,
              value: c.productViews,
              meta: `${formatNumber(c.addToCart)} cart`,
            }))}
            color="#1f3a2c"
          />
          <HorizontalBarList
            title="Acquisition Sources"
            subtitle="Sessions grouped by referrer & UTM source"
            items={sources.map((s) => ({
              label: s.source,
              value: s.sessions,
              meta: `${formatNumber(s.visitors)} est. visitors`,
            }))}
            color="#935025"
          />
        </div>
      </div>

      <div className="kr-card kr-card-soft" style={{ gap: "6px" }}>
        <strong style={{ fontSize: "13px" }}>Metric Definitions</strong>
        <p className="kr-section-note">{metricDefinitions.visitors}</p>
        <p className="kr-section-note">{metricDefinitions.sessions}</p>
        <p className="kr-section-note">{metricDefinitions.whatsappClickRate}</p>
      </div>
    </div>
  );
}
