import { createClient } from "@sanity/client";
import { getCliClient } from "sanity/cli";
import { videos } from "./preview-assets.mjs";
import { seedHomeSettings, seedPreview } from "./home-seed-data.mjs";

const dry = process.argv.includes("--dry-run");
const apiVersion = "2025-02-19";
const client = dry
  ? createClient({
      projectId: process.env.SANITY_STUDIO_PROJECT_ID,
      dataset: process.env.SANITY_STUDIO_DATASET || "production",
      token: process.env.SANITY_READ_TOKEN,
      apiVersion,
      useCdn: false,
    })
  : getCliClient({ apiVersion }).withConfig({ useCdn: false });
const published = client.withConfig({ perspective: "published" });
const { storefront, courses, bundles } = await published.fetch(`{
  "storefront":*[_id == "storefront"][0],
  "courses":*[_type == "course"] | order(position asc, name asc){
    _id,_rev,slug,category,gallery,badge,description,components,price,previewVideo,hideBuiltInPreview
  },
  "bundles":*[_type == "bundle"]{_id,first,second,price}
}`);

if (!storefront)
  throw new Error(
    "Dokumen storefront belum terbit. Gunakan npm run studio:seed untuk pengisian awal.",
  );

if (storefront.home?.selectionsReady) {
  console.log("Pilihan beranda dan video bawaan sudah diimpor.");
} else {
  const updates = [];
  for (const video of videos) {
    const course = courses.find(({ slug }) => slug?.current === video.course);
    if (!course)
      throw new Error("Menu untuk video " + video.slug + " tidak ditemukan.");
    if (course.previewVideo?.asset?._ref || course.hideBuiltInPreview) continue;
    const previewVideo = await seedPreview(video, dry ? null : client);
    course.previewVideo = previewVideo;
    updates.push({ course, previewVideo });
  }
  const home = seedHomeSettings(storefront, courses, bundles);
  if (dry) {
    console.log(
      "Video yang akan diisi:",
      updates.map(({ course }) => course.slug.current).join(", "),
    );
    console.log(
      "Urutan video di beranda:",
      home.videos.courses.map(({ _ref }) => _ref).join(", "),
    );
  } else {
    const [draft, ...courseDrafts] = await client
      .withConfig({ perspective: "raw" })
      .getDocuments([
        "drafts.storefront",
        ...updates.map(({ course }) => "drafts." + course._id),
      ]);
    const tx = client.transaction();
    for (const [index, { course, previewVideo }] of updates.entries()) {
      tx.patch(course._id, (patch) =>
        patch.ifRevisionId(course._rev).set({ previewVideo }),
      );
      const courseDraft = courseDrafts[index];
      if (
        courseDraft &&
        !courseDraft.previewVideo?.asset?._ref &&
        !courseDraft.hideBuiltInPreview
      ) {
        tx.patch(courseDraft._id, (patch) =>
          patch.ifRevisionId(courseDraft._rev).set({ previewVideo }),
        );
      }
    }
    tx.patch(storefront._id, (patch) =>
      patch.ifRevisionId(storefront._rev).set({ home }),
    );
    if (draft && !draft.home?.selectionsReady) {
      const draftHome = seedHomeSettings(draft, courses, bundles);
      tx.patch(draft._id, (patch) =>
        patch.ifRevisionId(draft._rev).set({ home: draftHome }),
      );
    }
    await tx.commit();
    console.log(
      "Pilihan beranda diisi dan " +
        updates.length +
        " klip dihubungkan ke menu.",
    );
  }
}
