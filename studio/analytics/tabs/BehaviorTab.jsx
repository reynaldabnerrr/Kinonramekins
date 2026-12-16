import { InfoOutlineIcon } from "@sanity/icons";
import { formatNumber, HorizontalBarList, TrendAreaChart } from "../Charts.jsx";

export default function BehaviorTab({ data }) {
  const { stages, methodologyNote, languages, trend } = data;

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <div className="kr-banner kr-banner-warn">
        <InfoOutlineIcon style={{ fontSize: "19px", flexShrink: 0 }} />
        <div>
          <strong>Customer Interaction Counts:</strong> {methodologyNote}
        </div>
      </div>

      <div className="kr-grid-2">
        <HorizontalBarList
          title="Customer Interaction Counts (Sessions)"
          subtitle="Distinct sessions reaching each interaction stage"
          items={stages.map((s) => ({
            label: s.label,
            value: s.sessions,
            meta: `${formatNumber(s.events)} events`,
          }))}
          color="#935025"
        />

        <div className="kr-card">
          <div className="kr-section-head">
            <div>
              <h3 className="kr-section-title">Stage-by-Stage Activity</h3>
              <p className="kr-section-note">
                Current period vs. previous equivalent period
              </p>
            </div>
          </div>
          <div className="kr-table-wrap">
            <table className="kr-table">
              <thead>
                <tr>
                  <th>Stage</th>
                  <th className="kr-num">Events</th>
                  <th className="kr-num">Sessions</th>
                  <th className="kr-num">Prev sessions</th>
                </tr>
              </thead>
              <tbody>
                {stages.map((s) => (
                  <tr key={s.key}>
                    <td style={{ fontWeight: 600 }}>{s.label}</td>
                    <td className="kr-num">{formatNumber(s.events)}</td>
                    <td className="kr-num">
                      <strong>{formatNumber(s.sessions)}</strong>
                    </td>
                    <td className="kr-num">
                      {formatNumber(s.previousSessions)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <TrendAreaChart
        title="Customer Action Trend"
        subtitle="Daily product views, cart additions, checkout starts, and WhatsApp clicks"
        data={trend}
        series={[
          { key: "productViews", label: "Product views", color: "#935025" },
          { key: "addToCart", label: "Add to cart", color: "#1f3a2c" },
          { key: "beginCheckout", label: "Begin checkout", color: "#b86426" },
          { key: "whatsappClicks", label: "WhatsApp clicks", color: "#110d0b" },
        ]}
      />

      <HorizontalBarList
        title="Language Selections (language_change)"
        subtitle="ID vs. EN choices recorded from modal & header selector"
        items={languages.map((l) => ({
          label: l.language === "en" ? "English (EN)" : "Bahasa Indonesia (ID)",
          value: l.events,
        }))}
        emptyText="No language switch events recorded in this period."
        color="#1f3a2c"
      />
    </div>
  );
}
