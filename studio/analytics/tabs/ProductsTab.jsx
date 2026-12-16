import { IntentLink } from "sanity/router";
import { EditIcon, InfoOutlineIcon } from "@sanity/icons";
import { formatNumber, TrendAreaChart } from "../Charts.jsx";

export default function ProductsTab({ data, catalogMap }) {
  const { products, trend, bundles } = data;

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <div className="kr-banner">
        <InfoOutlineIcon style={{ fontSize: "19px", flexShrink: 0 }} />
        <div>
          Product metrics reflect customer interest (<code>view_item</code>,{" "}
          <code>select_item</code>, <code>add_to_cart</code>,{" "}
          <code>begin_checkout</code>). Popular items represent browsing and
          cart interest, not completed purchases.
        </div>
      </div>

      <TrendAreaChart
        title="Product Interaction Trend"
        subtitle="Daily product views, clicks, add-to-cart, and checkout initiations"
        data={trend}
        series={[
          { key: "productViews", label: "Views", color: "#935025" },
          { key: "productClicks", label: "Clicks", color: "#b86426" },
          { key: "addToCart", label: "Add to cart", color: "#1f3a2c" },
          { key: "checkoutIntent", label: "Checkout intent", color: "#110d0b" },
        ]}
      />

      <div className="kr-card">
        <div className="kr-section-head">
          <div>
            <h3 className="kr-section-title">
              Product Engagement ({products.length} menus with activity)
            </h3>
            <p className="kr-section-note">
              Linked to Sanity <code>course</code> documents via stable menu
              slug
            </p>
          </div>
        </div>

        {!products.length ? (
          <p className="kr-section-note">
            No product interactions recorded for this date range.
          </p>
        ) : (
          <div className="kr-table-wrap">
            <table className="kr-table">
              <thead>
                <tr>
                  <th>Menu</th>
                  <th>Category</th>
                  <th className="kr-num">Views</th>
                  <th className="kr-num">Clicks</th>
                  <th className="kr-num">Add to cart</th>
                  <th className="kr-num">Checkout intent</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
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
                                fontSize: "11.5px",
                                color: "var(--kr-ink-soft)",
                              }}
                            >
                              ID: {p.productId}
                              {doc?.kind ? ` · ${doc.kind}` : ""}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="kr-pill">
                          {doc?.category || p.categoryId || "—"}
                        </span>
                      </td>
                      <td className="kr-num">
                        <strong>{formatNumber(p.productViews)}</strong>
                      </td>
                      <td className="kr-num">
                        {formatNumber(p.productClicks)}
                      </td>
                      <td className="kr-num">{formatNumber(p.addToCart)}</td>
                      <td className="kr-num">
                        {formatNumber(p.checkoutIntent)}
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

      <div className="kr-card">
        <div className="kr-section-head">
          <div>
            <h3 className="kr-section-title">
              Bundle Interactions ({formatNumber(bundles.totalBundleClicks)} total{" "}
              <code>bundle_click</code> events)
            </h3>
            <p className="kr-section-note">
              Tracks bundle CTAs on the homepage and product detail pages
            </p>
          </div>
        </div>
        {!bundles.rows.length ? (
          <p className="kr-section-note">
            No bundle click events recorded in this date range.
          </p>
        ) : (
          <div className="kr-table-wrap">
            <table className="kr-table">
              <thead>
                <tr>
                  <th>Bundle</th>
                  <th>Action</th>
                  <th className="kr-num">Clicks</th>
                  <th className="kr-num">Sessions</th>
                </tr>
              </thead>
              <tbody>
                {bundles.rows.map((b, i) => (
                  <tr key={`${b.bundleId}-${b.action}-${i}`}>
                    <td style={{ fontWeight: 600 }}>{b.bundleId}</td>
                    <td>
                      <span className="kr-pill">{b.action}</span>
                    </td>
                    <td className="kr-num">{formatNumber(b.clicks)}</td>
                    <td className="kr-num">{formatNumber(b.sessions)}</td>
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
