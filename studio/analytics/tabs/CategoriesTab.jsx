import { InfoOutlineIcon } from "@sanity/icons";
import { formatNumber, HorizontalBarList, TrendAreaChart } from "../Charts.jsx";

export default function CategoriesTab({ data }) {
  const { directCategoryViews, productCategories, trend } = data;

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <div className="kr-banner">
        <InfoOutlineIcon style={{ fontSize: "19px", flexShrink: 0 }} />
        <div>
          <strong>Direct category views</strong> (<code>category_view</code>{" "}
          when browsing category tabs in <code>/menu</code>) are displayed
          separately from <strong>aggregated product interactions</strong>{" "}
          (product views, clicks, and cart additions grouped by category).
        </div>
      </div>

      <div className="kr-grid-2">
        <div className="kr-card">
          <div className="kr-section-head">
            <div>
              <h3 className="kr-section-title">Direct Category Tab Views</h3>
              <p className="kr-section-note">
                <code>category_view</code> events triggered on catalog tabs
              </p>
            </div>
          </div>
          {!directCategoryViews.length ? (
            <p className="kr-section-note">
              No direct category tab views recorded in this date range.
            </p>
          ) : (
            <div className="kr-table-wrap">
              <table className="kr-table">
                <thead>
                  <tr>
                    <th>Category / Collection</th>
                    <th>Type</th>
                    <th className="kr-num">Views</th>
                    <th className="kr-num">Sessions</th>
                  </tr>
                </thead>
                <tbody>
                  {directCategoryViews.map((r) => (
                    <tr key={`${r.categoryId}-${r.categoryType}`}>
                      <td style={{ fontWeight: 600 }}>{r.categoryName}</td>
                      <td>
                        <span className="kr-pill">{r.categoryType}</span>
                      </td>
                      <td className="kr-num">{formatNumber(r.views)}</td>
                      <td className="kr-num">{formatNumber(r.sessions)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <HorizontalBarList
          title="Category Popularity (Product Views)"
          subtitle="Aggregated product views grouped by category"
          items={productCategories.map((c) => ({
            label: c.categoryId,
            value: c.productViews,
            meta: `${formatNumber(c.addToCart)} cart`,
          }))}
          color="#1f3a2c"
        />
      </div>

      <div className="kr-card">
        <div className="kr-section-head">
          <h3 className="kr-section-title">
            Product Activity Grouped by Category
          </h3>
        </div>
        {!productCategories.length ? (
          <p className="kr-section-note">
            No category-grouped product activity recorded yet.
          </p>
        ) : (
          <div className="kr-table-wrap">
            <table className="kr-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th className="kr-num">Product views</th>
                  <th className="kr-num">Product clicks</th>
                  <th className="kr-num">Add to cart</th>
                  <th className="kr-num">Checkout intent</th>
                </tr>
              </thead>
              <tbody>
                {productCategories.map((c) => (
                  <tr key={c.categoryId}>
                    <td style={{ fontWeight: 600 }}>{c.categoryId}</td>
                    <td className="kr-num">
                      <strong>{formatNumber(c.productViews)}</strong>
                    </td>
                    <td className="kr-num">{formatNumber(c.productClicks)}</td>
                    <td className="kr-num">{formatNumber(c.addToCart)}</td>
                    <td className="kr-num">{formatNumber(c.checkoutIntent)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <TrendAreaChart
        title="Category & Product Interaction Trend"
        subtitle="Daily direct category views, product views, and add-to-cart events"
        data={trend}
        series={[
          { key: "categoryViews", label: "Category views", color: "#b86426" },
          { key: "productViews", label: "Product views", color: "#935025" },
          { key: "addToCart", label: "Add to cart", color: "#1f3a2c" },
        ]}
      />
    </div>
  );
}
