export const FB_PIXEL_IDS = (process.env.NEXT_PUBLIC_META_PIXEL_IDS ?? "")
  .split(",")
  .map((id) => id.trim())
  .filter(Boolean);

type ReactPixelType = typeof import("react-facebook-pixel");
let pixelPromise: Promise<ReactPixelType | null> | undefined;

function loadPixel(): Promise<ReactPixelType | null> {
  if (typeof window === "undefined" || FB_PIXEL_IDS.length === 0) {
    return Promise.resolve(null);
  }
  if (!pixelPromise) {
    pixelPromise = import("react-facebook-pixel")
      .then((mod) => {
        const pixel = mod.default;
        FB_PIXEL_IDS.forEach((id) => {
          pixel.init(id);
        });
        return pixel;
      })
      .catch((err) => {
        console.error("Failed to load FB Pixel", err);
        pixelPromise = undefined;
        return null;
      });
  }
  return pixelPromise;
}

/** Initialize Meta Pixel once when pixel IDs are configured. */
export const initPixel = () => {
  void loadPixel();
};

/** Track a standard Meta Pixel event when pixel IDs are configured. */
export const track = (name: string, options: Record<string, unknown> = {}) => {
  if (FB_PIXEL_IDS.length === 0) return;
  void loadPixel().then((pixel) => {
    pixel?.track(name, options);
  });
};

/** Track a Meta Pixel PageView when pixel IDs are configured. */
export const pageview = () => {
  if (FB_PIXEL_IDS.length === 0) return;
  void loadPixel().then((pixel) => {
    pixel?.pageView();
  });
};
