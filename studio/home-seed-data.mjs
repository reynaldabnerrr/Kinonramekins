import { homeDefaults } from "../src/data/home-defaults.mjs";
import { homeLimits } from "../src/data/content-limits.mjs";
import { courseBadge, defaultHomeMenus } from "../src/data/home-menus.mjs";
import { previewAssets } from "./preview-assets.mjs";

export const ref = (_ref) => ({ _type: "reference", _ref });

export function seedHomeSettings(storefront, menus, bundles) {
  const home = storefront.home ?? {};
  if (home.selectionsReady) return home;

  const courses = menus.flatMap((menu) =>
    menu.slug?.current && menu.category?._ref && menu.gallery?.length
      ? [
          {
            ...menu,
            id: menu.slug.current,
            badge: courseBadge(menu),
            preview: menu.previewVideo?.asset?._ref,
          },
        ]
      : [],
  );
  const byId = new Map(courses.map((menu) => [menu._id, menu]));
  const priorities = (storefront.picks ?? []).flatMap(
    ({ _ref }) => byId.get(_ref)?.id ?? [],
  );
  const defaults = defaultHomeMenus(courses, priorities);
  const bundle = bundles.find(({ first, second, price }) => {
    const a = byId.get(first?._ref);
    const b = byId.get(second?._ref);
    return a && b && a !== b && price > 0 && price < a.price + b.price;
  });
  const list = (existing, choices, limit) =>
    existing?.length
      ? existing
      : choices.slice(0, limit).map(({ _id }) => ({ ...ref(_id), _key: _id }));

  return {
    ...home,
    selectionsReady: true,
    videos: {
      ...homeDefaults.videos,
      ...home.videos,
      courses: list(home.videos?.courses, defaults.videos, homeLimits.videos),
    },
    christmas: {
      ...homeDefaults.christmas,
      ...home.christmas,
      courses: list(
        home.christmas?.courses,
        defaults.christmas,
        homeLimits.menus,
      ),
    },
    latest: {
      ...homeDefaults.latest,
      ...home.latest,
      courses: list(home.latest?.courses, defaults.latest, homeLimits.menus),
    },
    bundles: {
      ...homeDefaults.bundles,
      ...home.bundles,
      offer: home.bundles?.offer ?? (bundle && ref(bundle._id)) ?? null,
      product:
        home.bundles?.product ??
        (defaults.bundleProduct && ref(defaults.bundleProduct._id)) ??
        null,
    },
  };
}

export async function seedPreview(video, client) {
  const assets = previewAssets(video);
  if (client) {
    const existing = await client.getDocuments(assets.map(({ _id }) => _id));
    await Promise.all(
      assets.map(async (asset, index) => {
        if (existing[index]) return;
        const response = await fetch(asset.url, {
          signal: AbortSignal.timeout(30000),
        });
        if (!response.ok)
          throw new Error("Aset Sanity tidak bisa dibaca: " + asset.filename);
        const uploaded = await client.assets.upload(
          asset._type === "sanity.fileAsset" ? "file" : "image",
          Buffer.from(await response.arrayBuffer()),
          { filename: asset.filename, contentType: asset.mimeType },
        );
        if (uploaded._id !== asset._id)
          throw new Error("Aset yang disalin tidak cocok: " + asset.filename);
      }),
    );
  }
  const [file, poster] = assets;
  return {
    _type: "file",
    asset: ref(file._id),
    poster: { _type: "image", asset: ref(poster._id) },
  };
}
