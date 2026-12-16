import { lazy } from "react";
import { ALL_FIELDS_GROUP, defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { TrendUpwardIcon } from "@sanity/icons";
import { TAG_DEFINITIONS } from "../src/lib/tag-rules.mjs";
import { TagCheckboxes } from "./TagCheckboxes.js";
import { SeoPreviewInput } from "./SeoPreviewInput.jsx";
import { homeDefaults } from "../src/data/home-defaults.mjs";
import { homeLimits, previewMaxBytes } from "../src/data/content-limits.mjs";

const AnalyticsTool = lazy(() => import("./AnalyticsTool.jsx"));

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
  field(name, title, "reference", {
    to: [{ type }],
    options: { disableNew: true },
    validation: required,
  });
const lines = (name, title) =>
  field(name, title, "array", { of: [{ type: "string" }] });
const singleLang = (name, title, type = "string") => [
  field(name, title, type, { validation: required }),
  field(name + "En", title + " (EN)", type, {
    hidden: true,
    readOnly: true,
  }),
];
const story = [
  ...singleLang("title", "Judul", "text").map((f) => ({ ...f, rows: 2 })),
  ...singleLang("text", "Penjelasan", "text"),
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
const grouped = (group, fields) => fields.map((item) => ({ ...item, group }));
const homeSection = (name, title, fields = []) =>
  field(name, title, "object", {
    group: name,
    options: { collapsible: false },
    fieldsets: [
      {
        name: "heading",
        title: "Ubah judul (opsional)",
        options: { collapsible: true, collapsed: true },
      },
    ],
    fields: [
      ...fields,
      field("hidden", "Sembunyikan bagian ini", "boolean"),
      field("title", "Judul bagian", "string", {
        fieldset: "heading",
      }),
      field("titleEn", "Judul bahasa Inggris", "string", {
        fieldset: "heading",
        hidden: true,
        readOnly: true,
      }),
    ],
  });
const homeMenus = (title, max, description) =>
  field("courses", title, "array", {
    description,
    of: [
      {
        type: "reference",
        to: [{ type: "course" }],
        options: { disableNew: true },
      },
    ],
    validation: (rule) => rule.unique().max(max),
  });
const doc = (name, title, fields, extra = {}) => ({
  type: "document",
  name,
  title,
  fields,
  ...extra,
});
const seoType = {
  type: "object",
  name: "seo",
  title: "SEO & Bagikan",
  components: {
    input: SeoPreviewInput,
  },
  fields: [
    field("title", "Judul SEO (opsional)", "string", {
      description:
        "Menggantikan judul halaman di Google (disarankan <= 60 karakter). Kosongkan untuk memakai nama menu/halaman otomatis.",
    }),
    field("description", "Deskripsi meta (opsional)", "text", {
      rows: 3,
      description:
        "Ringkasan untuk Google & WhatsApp/sosial media (disarankan <= 160 karakter). Kosongkan untuk memakai deskripsi otomatis.",
    }),
    field("image", "Gambar bagikan / Open Graph (opsional)", "image", {
      description:
        "Disarankan 1200x630 px. Kosongkan untuk memakai foto utama otomatis.",
      options: { hotspot: true },
    }),
    field("noIndex", "Sembunyikan dari mesin pencari (noindex)", "boolean", {
      description:
        "Aktifkan hanya jika halaman ini tidak ingin muncul di Google Search.",
      initialValue: false,
    }),
  ],
};
const category = doc(
  "category",
  "Kategori",
  [
    ...grouped("main", [
      text("name", "Nama"),
      field("slug", "Alamat kategori", "string", {
        description: "Contoh bars-brownies",
        validation: (r) => r.required().regex(/^[a-z0-9-]+$/),
      }),
      position,
    ]),
    field("seo", "SEO & Bagikan (opsional)", "seo", { group: "seo" }),
  ],
  {
    groups: [
      { name: "main", title: "Info kategori", default: true },
      { name: "seo", title: "SEO & Bagikan" },
      { ...ALL_FIELDS_GROUP, hidden: true },
    ],
  },
);
const course = doc(
  "course",
  "Menu",
  [
    ...grouped("main", [
      text("name", "Nama menu"),
      ref("category", "Kategori", "category"),
      price,
      field("kind", "Jenis menu", "string", {
        options: {
          list: [
            { title: "Kelas video + resep", value: "class" },
            { title: "Resep satuan", value: "recipe" },
          ],
        },
        initialValue: "class",
        validation: required,
      }),
      field("badge", "Label menu", "string", {
        description: "Pilih label khusus menu atau kosongkan jika tidak ada.",
        options: {
          list: [
            { title: "Best Seller", value: "Best Seller" },
            { title: "New", value: "New" },
            { title: "New Varian", value: "New flavor" },
            { title: "Christmas Special", value: "Christmas Special" },
            { title: "Bundle", value: "Bundle" },
          ],
        },
      }),
      field("tags", "Kriteria resep", "array", {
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
    ]),
    ...grouped("media", [
      field("previewVideo", "Unggah video pratinjau", "file", {
        description:
          "Pilih satu MP4 maksimal 20 MB. Setelah Publish, video tampil di halaman menu ini.",
        options: { accept: "video/mp4" },
        fields: [
          field("poster", "Sampul video (opsional)", "image", {
            description:
              "Jika kosong, galeri di halaman menu memakai cuplikan dari video.",
          }),
        ],
        validation: (rule) =>
          rule.custom(async (value, context) => {
            if (!value?.asset?._ref) return true;
            const asset = await context
              .getClient({ apiVersion: "2025-02-19" })
              .fetch(
                '*[_id == $id && _type == "sanity.fileAsset"][0]{mimeType,size}',
                { id: value.asset._ref },
              );
            if (asset?.mimeType !== "video/mp4")
              return "Pilih video berformat MP4.";
            return (
              asset.size <= previewMaxBytes || "Ukuran video maksimal 20 MB."
            );
          }),
      }),
      field("hideBuiltInPreview", "Pengaturan klip lama", "boolean", {
        hidden: true,
        readOnly: true,
      }),
      field("gallery", "Foto menu", "array", {
        description:
          "Geser foto untuk mengatur urutan. Foto pertama menjadi sampul.",
        of: [
          {
            type: "image",
            validation: required,
            fields: [
              field("alt", "Teks alternatif foto (opsional, untuk SEO)", "string", {
                description:
                  "Jelaskan isi foto secara singkat. Jika kosong, nama menu dipakai otomatis.",
              }),
            ],
          },
        ],
        validation: (r) => r.required().min(1),
      }),
    ]),
    ...grouped("copy", [
      ...singleLang("description", "Deskripsi", "text"),
      ...singleLang("components", "Isi resep", "text"),
      {
        ...lines("facilities", "Tambahan khusus"),
        fieldset: "extras",
      },
      {
        ...lines("facilitiesEn", "Tambahan bahasa Inggris"),
        fieldset: "extras",
        hidden: true,
        readOnly: true,
      },
    ]),
    ...grouped("advanced", [
      field("slug", "Alamat menu", "slug", {
        options: { source: "name" },
        description:
          "Tekan Generate saat membuat menu baru. Pertahankan alamat menu yang sudah dibagikan.",
        validation: required,
      }),
      position,
    ]),
    ...grouped("seo", [
      field("seo", "SEO & Bagikan (opsional)", "seo"),
    ]),
  ],
  {
    fieldsets: [
      {
        name: "extras",
        title: "Tambahan khusus menu (opsional)",
        description:
          "Isi jika menu ini punya bonus atau fasilitas khusus. Poinnya tampil di bagian Yang kamu dapat. Daftar resep diisi lewat kolom Isi resep.",
        options: { collapsible: true, collapsed: true },
      },
    ],
    groups: [
      { name: "main", title: "Info menu", default: true },
      { name: "media", title: "Foto & video" },
      { name: "copy", title: "Deskripsi & isi" },
      { name: "advanced", title: "Alamat & urutan" },
      { name: "seo", title: "SEO & Bagikan" },
      { ...ALL_FIELDS_GROUP, hidden: true },
    ],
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
const settings = doc(
  "storefront",
  "Pengaturan toko",
  [
    field("whatsapp", "WhatsApp dengan kode negara", "string", {
      group: "contact",
      validation: (r) => r.required().regex(/^\+?[1-9][\d -]{7,20}$/),
    }),
    { ...text("instagram", "Instagram"), group: "contact" },
    rows(
      "heroes",
      "Sorotan utama",
      [
        ref("course", "Menu yang disorot"),
        field("photo", "Foto sorotan", "image", {
          description:
            "Jika kosong, foto pertama dari menu yang dipilih akan dipakai.",
        }),
        ...story,
        field("style", "Latar foto", "string", {
          options: {
            list: [
              { title: "Latar krem", value: "light" },
              { title: "Foto penuh", value: "dark" },
            ],
          },
          initialValue: "light",
          validation: required,
        }),
      ],
      { group: "hero", validation: (r) => r.required().min(1).max(1) },
    ),
    field("picks", "Urutan lama beranda", "array", {
      hidden: true,
      readOnly: true,
      of: [{ type: "reference", to: [{ type: "course" }] }],
    }),
    field("home", "Bagian beranda", "object", {
      group: "home",
      options: { collapsible: false },
      groups: [
        { name: "videos", title: "Menu Favorit", default: true },
        { name: "christmas", title: "Menu Natal" },
        { name: "latest", title: homeDefaults.latest.title },
        { name: "bundles", title: "Paket" },
        { ...ALL_FIELDS_GROUP, hidden: true },
      ],
      fields: [
        field("selectionsReady", "Daftar beranda sudah diisi", "boolean", {
          hidden: true,
          readOnly: true,
        }),
        homeSection("videos", "Menu Favorit", [
          homeMenus(
            "Menu yang tampil",
            homeLimits.videos,
            "Pilih hingga 5 menu dan geser untuk mengurutkan. Menu tanpa video memakai foto pertama.",
          ),
        ]),
        homeSection("christmas", "Edisi Spesial Natal", [
          homeMenus(
            "Menu yang tampil",
            homeLimits.menus,
            "Pilih hingga 4 menu dan geser untuk mengurutkan.",
          ),
        ]),
        homeSection("latest", homeDefaults.latest.title, [
          homeMenus(
            "Menu yang tampil",
            homeLimits.menus,
            "Pilih hingga 4 menu dan geser untuk mengurutkan.",
          ),
        ]),
        homeSection("bundles", "Paket Bundling", [
          field("offer", "Paket dua menu dengan diskon", "reference", {
            to: [{ type: "bundle" }],
            options: { disableNew: true },
          }),
          field("product", "Menu yang dijual sebagai satu paket", "reference", {
            to: [{ type: "course" }],
            options: {
              disableNew: true,
              filter: 'badge == "Bundle" || description match "bundling*"',
            },
          }),
        ]),
        field("reviews", "Testimoni lama", "object", {
          hidden: true,
          readOnly: true,
          fields: [
            field("hidden", "Sembunyikan", "boolean"),
            field("title", "Judul"),
            field("titleEn", "Judul (EN)"),
            rows("items", "Foto testimoni", [
              field("photo", "Foto", "image"),
              field("text", "Isi testimoni", "text"),
            ]),
          ],
        }),
      ],
    }),
    {
      ...lines("facilities", "Yang didapat di semua kelas"),
      group: "ordering",
      description: "Diisi sekali dan otomatis tampil di setiap halaman kelas.",
    },
    {
      ...lines("facilitiesEn", "Yang didapat di semua kelas (EN)"),
      group: "ordering",
      hidden: true,
      readOnly: true,
    },
    rows("steps", "Cara daftar", story, {
      group: "ordering",
      validation: (r) => r.required().min(1),
    }),
    rows("faq", "Tanya jawab", story, { group: "ordering" }),
    field("seo", "SEO Beranda & Bagikan (opsional)", "seo", { group: "seo" }),
  ],
  {
    preview: { prepare: () => ({ title: "Beranda & pengaturan toko" }) },
    groups: [
      { name: "home", title: "Beranda", default: true },
      { name: "hero", title: "Sorotan utama" },
      { name: "ordering", title: "Cara daftar & FAQ" },
      { name: "contact", title: "Kontak" },
      { name: "seo", title: "SEO & Bagikan" },
      { ...ALL_FIELDS_GROUP, hidden: true },
    ],
  },
);
export default defineConfig({
  name: "kinonramekins",
  title: "Kinonramekins",
  projectId: process.env.SANITY_STUDIO_PROJECT_ID,
  dataset: process.env.SANITY_STUDIO_DATASET || "production",
  auth: {
    loginMethod: "token",
  },
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("Kinonramekins")
          .items([
            S.listItem()
              .id("berandaPendaftaranKontak")
              .title("Beranda & pengaturan toko")
              .child(
                S.document().schemaType("storefront").documentId("storefront"),
              ),
            ...["course", "bundle", "category"].map((type) =>
              S.documentTypeListItem(type),
            ),
          ]),
    }),
  ],
  tools: (prev) => [
    ...prev,
    {
      name: "analytics",
      title: "Analytics",
      icon: TrendUpwardIcon,
      component: AnalyticsTool,
    },
  ],
  schema: {
    types: [seoType, course, category, bundle, settings],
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
