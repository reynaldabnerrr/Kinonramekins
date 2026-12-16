import { useFormValue, useColorSchemeValue } from "sanity";

function clampText(text, max) {
  if (!text) return "";
  const clean = String(text).trim().replace(/\s+/g, " ");
  if (clean.length <= max) return clean;
  return clean.slice(0, max - 1).trimEnd() + "…";
}

export function SeoPreviewInput(props) {
  const { value = {}, renderDefault } = props;
  const scheme = useColorSchemeValue();
  const isDark = scheme === "dark";

  const docType = useFormValue(["_type"]);
  const docName = useFormValue(["name"]);
  const docDesc = useFormValue(["description"]);
  const docSlug = useFormValue(["slug"]);

  const slugCurrent =
    typeof docSlug === "string" ? docSlug : docSlug?.current || "";

  const fallbackTitle =
    docType === "storefront"
      ? "Kinonramekins — Kelas Baking Online & Resep Kue"
      : docName
        ? `${docName} | Kinonramekins`
        : "Kinonramekins";

  const fallbackDesc =
    docType === "storefront"
      ? "Belajar membuat cookies, cake, roti, dan pastry dari rumah dengan video panduan, resep tertulis, dan konsultasi WhatsApp."
      : docDesc ||
        "Kelas baking online dan resep tertulis Kinonramekins lengkap dengan video panduan dan konsultasi WhatsApp.";

  const effectiveTitle = value?.title?.trim()
    ? `${value.title.trim()} | Kinonramekins`
    : fallbackTitle;
  const effectiveDesc = value?.description?.trim() || fallbackDesc;

  const titleLen = (value?.title?.trim() || fallbackTitle).length;
  const descLen = effectiveDesc.length;
  const isCustomTitle = Boolean(value?.title?.trim());
  const isCustomDesc = Boolean(value?.description?.trim());

  const previewPath =
    docType === "course" && slugCurrent
      ? `/menu/${slugCurrent}`
      : docType === "category" && slugCurrent
        ? `/menu/kategori/${slugCurrent}`
        : "/";

  const surface = isDark ? "#1e1713" : "#fff9ee";
  const border = isDark ? "rgba(255, 249, 238, 0.16)" : "rgba(36, 18, 13, 0.18)";
  const muted = isDark ? "#c9b8aa" : "#624a4a";
  const ink = isDark ? "#fff9ee" : "#110d0b";
  const badgeBg = isDark ? "#2d221c" : "#f4e9d6";

  return (
    <div style={{ display: "grid", gap: "16px" }}>
      {renderDefault(props)}
      <div
        style={{
          padding: "16px",
          borderRadius: "12px",
          background: surface,
          border: `1px solid ${border}`,
          color: ink,
          display: "grid",
          gap: "10px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "8px",
          }}
        >
          <span
            style={{
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
              color: muted,
            }}
          >
            Pratinjau Hasil Pencarian Google
          </span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            <span
              style={{
                fontSize: "11px",
                padding: "3px 9px",
                borderRadius: "99px",
                background: badgeBg,
                color: titleLen > 65 ? "#941e1b" : ink,
                fontWeight: 600,
              }}
            >
              Judul: {titleLen} karakter {isCustomTitle ? "(kustom)" : "(otomatis)"}
            </span>
            <span
              style={{
                fontSize: "11px",
                padding: "3px 9px",
                borderRadius: "99px",
                background: badgeBg,
                color: descLen > 165 ? "#941e1b" : ink,
                fontWeight: 600,
              }}
            >
              Deskripsi: {descLen} karakter {isCustomDesc ? "(kustom)" : "(otomatis)"}
            </span>
            {value?.noIndex && (
              <span
                style={{
                  fontSize: "11px",
                  padding: "3px 9px",
                  borderRadius: "99px",
                  background: "#941e1b",
                  color: "#fff9ee",
                  fontWeight: 700,
                }}
              >
                Disembunyikan (noindex)
              </span>
            )}
          </div>
        </div>
        <div
          style={{
            padding: "12px 14px",
            borderRadius: "10px",
            background: isDark ? "#15100d" : "#ffffff",
            border: `1px solid ${border}`,
            display: "grid",
            gap: "4px",
          }}
        >
          <div style={{ fontSize: "12px", color: muted }}>
            kinonramekins.com{previewPath}
          </div>
          <div
            style={{
              fontSize: "17px",
              fontWeight: 600,
              color: isDark ? "#93c5fd" : "#1a0dab",
              lineHeight: 1.3,
            }}
          >
            {clampText(effectiveTitle, 65)}
          </div>
          <div style={{ fontSize: "13px", color: muted, lineHeight: 1.45 }}>
            {clampText(effectiveDesc, 160)}
          </div>
        </div>
      </div>
    </div>
  );
}
