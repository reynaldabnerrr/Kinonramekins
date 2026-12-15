export function chooseLanguage(language: string) {
  if (language !== "id" && language !== "en") return;
  document.cookie = `lang=${language}; Path=/; Max-Age=31536000; SameSite=Lax`;
  document.cookie = "language-chosen=1; Path=/; SameSite=Lax";
  if (document.documentElement.lang !== language) window.location.reload();
}
