import { trackLanguageChange, type LanguageChoiceSource } from "@/lib/gtag";

export function chooseLanguage(
  language: string,
  source: LanguageChoiceSource = "header_selector",
) {
  if (language !== "id" && language !== "en") return;
  const previousLanguage =
    document.documentElement.lang === "en" ? "en" : "id";
  const willReload = previousLanguage !== language;
  trackLanguageChange(
    {
      previousLanguage,
      newLanguage: language,
      source,
      changed: willReload,
    },
    { persistAcrossReload: willReload },
  );
  document.cookie = `lang=${language}; Path=/; Max-Age=31536000; SameSite=Lax`;
  document.cookie = "language-chosen=1; Path=/; SameSite=Lax";
  if (willReload) window.location.reload();
}
