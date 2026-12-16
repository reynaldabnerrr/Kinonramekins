import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parse, evaluate } from "groq-js";
import assert from "node:assert/strict";
import { previewQuery, query } from "../src/data/query.mjs";
import { previewMaxBytes } from "../src/data/content-limits.mjs";
import { homeDefaults } from "../src/data/home-defaults.mjs";
import { previewAssets, videos } from "./preview-assets.mjs";
import { seedHomeSettings, seedPreview } from "./home-seed-data.mjs";
import { getCliClient } from "sanity/cli";

const dry = process.argv.includes("--dry-run");
const client = dry
  ? null
  : getCliClient({ apiVersion: "2025-02-19" }).withConfig({ useCdn: false });
const load = (name) =>
  JSON.parse(readFileSync(resolve("../src/data", name + ".json"), "utf8"));
const { categories, bundles, settings } = load("site");
const courses = load("courses");
const ref = (_ref) => ({ _type: "reference", _ref });
const course = (id) => {
  if (!courses.some((c) => c.id === id)) throw Error("Unknown menu " + id);
  return ref("course-" + id);
};
const keys = (rows) => rows.map((row, i) => ({ ...row, _key: "item" + i }));
const assets = new Map();
const previewFiles = [];
async function photo(path) {
  if (!assets.has(path)) {
    const asset = dry
      ? { _id: "dry-" + path }
      : await client.assets.upload(
          "image",
          readFileSync(resolve("../public", path.slice(1))),
          {
            filename: path.split("/").pop(),
          },
        );
    assets.set(path, asset._id);
  }
  return { _type: "image", asset: ref(assets.get(path)) };
}
async function seed() {
  const documents = categories.map(({ slug, name }, position) => ({
    _type: "category",
    _id: "category-" + slug,
    name,
    slug,
    position,
  }));
  for (const [
    position,
    { id, category, gallery, ...item },
  ] of courses.entries()) {
    const photos = [];
    for (const path of gallery) photos.push(await photo(path));
    const clip = videos.find((video) => video.course === id);
    const previewVideo = clip && (await seedPreview(clip, client));
    if (dry && previewVideo) {
      const [video, poster] = previewAssets(clip);
      previewFiles.push({ ...video, size: previewMaxBytes }, poster);
    }
    documents.push({
      ...item,
      _type: "course",
      _id: "course-" + id,
      position,
      slug: { _type: "slug", current: id },
      category: ref(
        "category-" + categories.find((c) => c.name === category).slug,
      ),
      gallery: keys(photos),
      ...(previewVideo ? { previewVideo } : {}),
    });
  }
  for (const b of bundles)
    documents.push({
      ...b,
      _id: "bundle-" + b.first + "-" + b.second,
      _type: "bundle",
      first: course(b.first),
      second: course(b.second),
    });
  const heroes = [];
  for (const h of settings.heroes)
    heroes.push({
      ...h,
      course: course(h.course),
      photo: await photo(h.photo),
    });
  const storefront = {
    ...settings,
    _type: "storefront",
    _id: "storefront",
    heroes: keys(heroes),
    picks: keys(settings.picks.map(course)),
    steps: keys(settings.steps),
    faq: keys(settings.faq),
  };
  storefront.home = seedHomeSettings(
    storefront,
    documents.filter(({ _type }) => _type === "course"),
    documents.filter(({ _type }) => _type === "bundle"),
  );
  documents.push(storefront);
  if (new Set(documents.map((d) => d._id)).size !== documents.length)
    throw Error("Duplicate ID");
  if (dry) {
    const images = Array.from(assets, ([url, _id]) => ({
      _id,
      _type: "sanity.imageAsset",
      url,
    }));
    const parsed = parse(query);
    const parsedPreviews = parse(previewQuery);
    const dataset = [...documents, ...images, ...previewFiles];
    const read = async () => (await evaluate(parsed, { dataset })).get();
    const readPreviews = async () =>
      (await evaluate(parsedPreviews, { dataset })).get();
    const result = await read();
    assert.deepEqual(result.categories, categories);
    assert.deepEqual(
      result.bundles,
      bundles.map((item) => ({
        ...item,
        id: "bundle-" + item.first + "-" + item.second,
      })),
    );
    assert.deepEqual(result.courses, courses);
    const previews = await readPreviews();
    assert.equal(previews.length, videos.length);
    for (const clip of videos) {
      const [video, poster] = previewAssets(clip);
      assert.deepEqual(
        previews.find(({ id }) => id === clip.course),
        {
          id: clip.course,
          src: video.url,
          poster: poster.url,
        },
      );
    }
    assert.deepEqual(result.settings.heroes, settings.heroes);
    assert.deepEqual(result.settings.picks, settings.picks);
    assert.equal(result.settings.whatsapp, settings.whatsapp);
    for (const [section, defaults] of Object.entries(homeDefaults)) {
      const { hidden, title, titleEn } = result.settings.home[section];
      assert.deepEqual({ hidden, title, titleEn }, defaults);
    }

    assert.equal(result.settings.home.selectionsReady, true);
    assert.deepEqual(result.settings.home.videos.courses, [
      "2",
      "29",
      "3",
      "4",
    ]);
    assert.deepEqual(seedHomeSettings(storefront, [], []), storefront.home);
    storefront.home = {
      videos: { courses: keys([course("3"), course("2")]) },
      latest: { hidden: true, title: "Pilihan terbaru" },
      bundles: { offer: ref("bundle-31-32"), product: course("26") },
      reviews: {
        items: [
          {
            photo: { asset: ref("review-image") },
            text: "Contoh testimoni",
          },
        ],
      },
    };
    const courseWithUpload = documents.find(({ _id }) => _id === "course-3");
    courseWithUpload.previewVideo = { asset: ref("test-video") };
    const video = {
      _id: "test-video",
      _type: "sanity.fileAsset",
      mimeType: "video/mp4",
      size: previewMaxBytes,
      url: previewAssets(videos[0])[0].url,
    };
    dataset.push(video, {
      _id: "review-image",
      _type: "sanity.imageAsset",
      url: "/reviews/IMG_6424.webp",
      metadata: { dimensions: { width: 895, height: 545 } },
    });
    const custom = await read();
    assert.deepEqual(custom.settings.home.videos.courses, ["3", "2"]);
    assert.equal(custom.settings.home.latest.hidden, true);
    assert.equal(custom.settings.home.bundles.offer, "bundle-31-32");
    assert.deepEqual(custom.settings.home.reviews.items, [
      {
        src: "/reviews/IMG_6424.webp",
        text: "Contoh testimoni",
        width: 895,
        height: 545,
      },
    ]);
    assert.deepEqual(
      (await readPreviews()).find(({ id }) => id === "3"),
      { id: "3", src: video.url, poster: null },
    );
    video.size += 1;
    assert.equal(
      (await readPreviews()).find(({ id }) => id === "3"),
      undefined,
    );
    video.size = previewMaxBytes;
    video.mimeType = "video/quicktime";
    assert.equal(
      (await readPreviews()).find(({ id }) => id === "3"),
      undefined,
    );
    delete courseWithUpload.previewVideo;
    assert.ok(!(await readPreviews()).some(({ id }) => id === "3"));
    assert.deepEqual((await read()).settings.home.videos.courses, ["3", "2"]);
  }
  if (client) {
    const tx = client.transaction();
    for (const d of documents) tx.createIfNotExists(d);
    await tx.commit();
  }
  console.log(
    dry ? "Dry run" : "Import finished",
    documents.length,
    "documents,",
    assets.size,
    "images",
  );
}
seed().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
