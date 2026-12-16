import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { TAG_DEFINITIONS } from "../src/lib/tag-rules.mjs";
import { TagCheckboxes } from "./TagCheckboxes.js";

const required = (r) => r.required();
const field = (name, title, type = "string", extra = {}) => ({
  name,
  title,
  type,
  ...extra,
});
const text = (name, title) =>
  field(name, title, "string", { validation: required });
const price = field("price", "Harga (Rp)", "number", {
  validation: (r) => r.required().integer().positive(),
});
const position = field("position", "Urutan", "number", {
  initialValue: 100,
  validation: required,
});
const ref = (name, title, type = "course") =>
  field(name, title, "reference", { to: [{ type }], validation: required });
const lines = (name, title) =>
  field(name, title, "array", { of: [{ type: "string" }] });
const bilingual = (name, title, type = "string") => [
  field(name, title + " (ID)", type, { validation: required }),
  field(name + "En", title + " (EN)", type),
];
const story = [
  ...bilingual("title", "Judul", "text").map((f) => ({ ...f, rows: 2 })),
  ...bilingual("text", "Penjelasan", "text"),
];
const rows = (name, title, fields, extra = {}) =>
  field(name, title, "array", {
    of: [
      {
        type: "object",
        fields,
        preview: { select: { title: "title", media: "photo" } },
      },
    ],
    ...extra,
  });
const doc = (name, title, fields, extra = {}) => ({
  type: "document",
  name,
  title,
  fields,
  ...extra,
});
const category = doc("category", "Kategori", [
  text("name", "Nama"),
  field("slug", "Alamat kategori", "string", {
    description: "Contoh bars-brownies",
    validation: (r) => r.required().regex(/^[a-z0-9-]+$/),
  }),
  position,
]);
const course = doc(
  "course",
  "Kelas dan resep",
  [
    text("name", "Nama menu"),
    field("slug", "Alamat menu", "slug", {
      options: { source: "name" },
      description: "Jangan ubah alamat yang sudah dibagikan.",
      validation: required,
    }),
    field("kind", "Jenis", "string", {
      options: {
        list: [
          { title: "Kelas video + resep", value: "class" },
          { title: "Resep satuan", value: "recipe" },
        ],
      },
      initialValue: "class",
      validation: required,
    }),
    ref("category", "Kategori", "category"),
    price,
    position,
    field("badge", "Label", "string", {
      description: "Pilih label khusus menu atau kosongkan jika tidak ada.",
      options: {
        list: [
          { title: "Best Seller", value: "Best Seller" },
          { title: "New", value: "New" },
          { title: "New flavor", value: "New flavor" },
          { title: "Christmas Special", value: "Christmas Special" },
          { title: "Bundle", value: "Bundle" },
        ],
      },
    }),
    field("tags", "Badge kriteria", "array", {
      description:
        "Centang kriteria menu yang diinginkan. Badge otomatis tampil di website.",
      of: [{ type: "string" }],
      options: {
        list: TAG_DEFINITIONS.map((t) => ({
          title: t.studioTitle,
          value: t.key,
        })),
      },
      components: {
        input: TagCheckboxes,
      },
    }),
    field("gallery", "Foto (foto pertama menjadi sampul)", "array", {
      of: [{ type: "image", validation: required }],
      validation: (r) => r.required().min(1),
    }),
    ...bilingual("description", "Deskripsi", "text"),
    ...bilingual("components", "Isi resep", "text"),
    lines("facilities", "Fasilitas tambahan atau isi resep satuan (ID)"),
    lines("facilitiesEn", "Fasilitas tambahan atau isi resep satuan (EN)"),
  ],
  {
    preview: {
      select: { title: "name", subtitle: "category.name", media: "gallery.0" },
    },
  },
);
const bundle = doc(
  "bundle",
  "Paket",
  [
    text("label", "Nama paket"),
    ref("first", "Menu pertama"),
    ref("second", "Menu kedua"),
    price,
  ],
  {
    validation: (r) =>
      r.custom((v) =>
        v?.first?._ref && v.first._ref === v.second?._ref
          ? "Pilih dua menu berbeda"
          : true,
      ),
  },
);
const settings = doc("storefront", "Pengaturan toko", [
  field("whatsapp", "WhatsApp dengan kode negara", "string", {
    validation: (r) => r.required().regex(/^\+?[1-9][\d -]{7,20}$/),
  }),
  text("instagram", "Instagram"),
  rows(
    "heroes",
    "Sorotan beranda",
    [
      ref("course", "Menu"),
      field("photo", "Foto utama", "image"),
      field("style", "Tampilan", "string", {
        options: {
          list: [
            { title: "A · Latar krem", value: "light" },
            { title: "E · Foto penuh", value: "dark" },
          ],
        },
        initialValue: "light",
        validation: required,
      }),
      ...story,
    ],
    { validation: (r) => r.required().min(1).max(1) },
  ),
  field("picks", "Pilihan beranda", "array", {
    of: [{ type: "reference", to: [{ type: "course" }] }],
    validation: (r) => r.unique().max(8),
  }),
  lines("facilities", "Fasilitas semua kelas (ID)"),
  lines("facilitiesEn", "Fasilitas semua kelas (EN)"),
  rows("steps", "Cara daftar", story, {
    validation: (r) => r.required().min(1),
  }),
  rows("faq", "Tanya jawab", story),
]);
export default defineConfig({
  name: "kinonramekins",
  title: "Kinonramekins",
  projectId: process.env.SANITY_STUDIO_PROJECT_ID,
  dataset: process.env.SANITY_STUDIO_DATASET || "production",
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("Kinonramekins")
          .items([
            S.listItem()
              .title("Beranda, pendaftaran & kontak")
              .child(
                S.document().schemaType("storefront").documentId("storefront"),
              ),
            ...["course", "category", "bundle"].map((type) =>
              S.documentTypeListItem(type),
            ),
          ]),
    }),
  ],
  schema: {
    types: [course, category, bundle, settings],
    templates: (t) => t.filter((x) => x.schemaType !== "storefront"),
  },
  document: {
    actions: (actions, context) =>
      context.schemaType === "storefront"
        ? actions.filter(
            (a) => !["duplicate", "delete", "unpublish"].includes(a.action),
          )
        : actions,
  },
});
