import data from "@/data/courses.json";
import type { Course } from "@/types";

export const courses: Course[] = data;

export const categories = [
  { slug: "cakes-desserts", name: "Cakes & Desserts" },
  { slug: "cookies", name: "Cookies" },
  { slug: "breads", name: "Breads" },
  { slug: "pastries", name: "Pastries" },
  { slug: "bars-brownies", name: "Bars & Brownies" },
];

export const formatPrice = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
}).format;

export const whatsappNumber = "6289522453978";
export const whatsappDisplay = "+62 895-2245-3978";
export const instagramHandle = "@kinonramekins";
