import { IntentLink } from "sanity/router";
import { EditIcon, InfoOutlineIcon } from "@sanity/icons";
import {
  formatNumber,
  HorizontalBarList,
  KpiCard,
  TrendAreaChart,
} from "../Charts.jsx";

export default function WhatsAppTab({ data, catalogMap }) {
  const {
    summary,
    placements,
    pages,
    associatedProducts,
    associatedCategories,
    trend,
    disclaimer,
  } = data;

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <div className="kr-banner kr-banner-warn">
        <InfoOutlineIcon style={{ fontSize: "19px", flexShrink: 0 }} />
        <div>
          <strong>Ordering Intent Only:</strong> {disclaimer}
        </div>
      </div>

      <div className="kr-kpi-grid">
        <KpiCard
          label="Total WhatsApp clicks"
          comparison={summary.totalClicks}
          formattedValue={formatNumber(summary.totalClicks.current)}
        />
        <KpiCard
          label="Cart checkout clicks"
          comparison={summary.checkoutClicks}
          formattedValue={formatNumber(summary.checkoutClicks.current)}
        />
        <KpiCard
          label="Sessions with WhatsApp interaction"
          comparison={summary.sessionsWithWhatsApp}
          formattedValue={formatNumber(summary.sessionsWithWhatsApp.current)}
        />
        <KpiCard
          label="WhatsApp click-to-session rate"
          comparison={summary.clickToSessionRate}
          formattedValue={`${summary.clickToSessionRate.current.toFixed(2)}%`}
          definition="Unique sessions containing whatsapp_click divided by total sessions (capped at 100%)"
        />
      </div>

      <TrendAreaChart
        title="WhatsApp & Checkout Intent Trend"
        subtitle="Daily add-to-cart, checkout initiation, and WhatsApp clicks"
        data={trend}
        series={[
          { key: "addToCart", label: "Add to cart", color: "#1f3a2c" },
          { key: "beginCheckout", label: "Begin checkout", color: "#b86426" },
          { key: "whatsappClicks", label: "WhatsApp clicks", color: "#935025" },
        ]}
      />

      <div className="kr-grid-2">
        <HorizontalBarList
          title="WhatsApp Clicks by Placement"
          subtitle="Cart checkout button vs. footer vs. registration page"
          items={placements.map((p) => ({
            label: p.placement,
            value: p.clicks,
            meta: `${formatNumber(p.sessions)} sessions`,
          }))}
          color="#935025"
        />
        <HorizontalBarList
          title="Pages Driving WhatsApp Clicks"
          subtitle="Storefront routes where WhatsApp clicks occurred"
          items={pages.map((p) => ({
            label: p.pagePath,
            value: p.clicks,
            meta: `${formatNumber(p.sessions)} sessions`,
          }))}
          color="#1f3a2c"
        />
      </div>

      <div className="kr-grid-2">
        <div className="kr-card">
          <div className="kr-section-head">
            <div>
              <h3 className="kr-section-title">
                Products in WhatsApp Checkout Intent
              </h3>
              <p className="kr-section-note">
                Menus present in cart when clicking &quot;Order on
                WhatsApp&quot;
              </p>
            </div>
          </div>
          {!associatedProducts.length ? (
            <p className="kr-section-note">
              No checkout product associations recorded yet.
            </p>
          ) : (
            <div className="kr-table-wrap">
              <table className="kr-table">
                <thead>
                  <tr>
                    <th>Menu</th>
                    <th>Category</th>
                    <th className="kr-num">Checkout clicks</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {associatedProducts.map((p) => {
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
                            <span style={{ fontWeight: 600 }}>
                              {doc?.name || `Menu #${p.productId}`}
                            </span>
                          </div>
                        </td>
                        <td>
                          <span className="kr-pill">
                            {doc?.category || p.categoryId || "—"}
                          </span>
                        </td>
                        <td className="kr-num">
                          <strong>
                            {formatNumber(p.checkoutOrWhatsAppCount)}
                          </strong>
                        </td>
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

        <HorizontalBarList
          title="Categories in WhatsApp Checkout Intent"
          subtitle="Categories associated with cart WhatsApp checkout clicks"
          items={associatedCategories.map((c) => ({
            label: c.categoryId,
            value: c.checkoutOrWhatsAppCount,
          }))}
          color="#b86426"
        />
      </div>
    </div>
  );
}
