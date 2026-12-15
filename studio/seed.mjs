import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parse, evaluate } from "groq-js";
import assert from "node:assert/strict";
import { query } from "../src/data/query.mjs";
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
  documents.push({
    ...settings,
    _type: "storefront",
    _id: "storefront",
    heroes: keys(heroes),
    picks: keys(settings.picks.map(course)),
    steps: keys(settings.steps),
    faq: keys(settings.faq),
  });
  if (new Set(documents.map((d) => d._id)).size !== documents.length)
    throw Error("Duplicate ID");
  if (dry) {
    const images = Array.from(assets, ([url, _id]) => ({
      _id,
      _type: "sanity.imageAsset",
      url,
    }));
    const result = await (
      await evaluate(parse(query), { dataset: [...documents, ...images] })
    ).get();
    assert.deepEqual(result.categories, categories);
    assert.deepEqual(result.bundles, bundles);
    assert.deepEqual(result.courses, courses);
    assert.deepEqual(result.settings.heroes, settings.heroes);
    assert.deepEqual(result.settings.picks, settings.picks);
    assert.equal(result.settings.whatsapp, settings.whatsapp);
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
