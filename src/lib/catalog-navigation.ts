const catalogLocationKey = "kinon-last-catalog";

export function rememberCatalogLocation(search: string) {
  try {
    sessionStorage.setItem(
      catalogLocationKey,
      "/menu" + (search ? "?" + search : ""),
    );
  } catch {
    // The back link still has a category fallback when storage is unavailable.
  }
}

export function getCatalogLocation(fallback: string) {
  try {
    const saved = sessionStorage.getItem(catalogLocationKey);
    if (saved === "/menu" || saved?.startsWith("/menu?")) return saved;
  } catch {
    // Use the product's category for a direct visit or restricted storage.
  }
  return fallback;
}
