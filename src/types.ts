export type CourseTagFilter =
  | "gluten-free"
  | "no-mixer"
  | "vegan"
  | "beginner";

export interface CourseTag {
  key:
    | "gluten-free"
    | "gf-option"
    | "no-mixer"
    | "vegan"
    | "vegan-option"
    | "eggless"
    | "beginner";
  filter: CourseTagFilter;
  label: string;
}

export interface SeoMetadata {
  title?: string | null;
  description?: string | null;
  image?: string | null;
  noIndex?: boolean | null;
}

export interface Category {
  name: string;
  slug: string;
  updatedAt?: string;
  seo?: SeoMetadata | null;
}

export interface Course {
  id: string;
  category: string;
  name: string;
  price: number;
  kind: string;
  description: string;
  components: string;
  facilities: string[];
  gallery: string[];
  galleryAlts?: (string | null)[];
  badge: string | null;
  tags?: CourseTag[];
  preview?: { src: string; poster?: string };
  bundleWith?: { courseId: string; bundlePrice: number; label?: string };
  seo?: SeoMetadata | null;
  updatedAt?: string;
}

export interface CartCourse {
  id: string;
  category: string;
  name: string;
  price: number;
  kind: string;
  gallery: string[];
  badge: string | null;
  bundleWith?: { courseId: string; bundlePrice: number; label?: string };
}

export interface BundleDeal {
  id?: string;
  label: string;
  first: Course;
  second: Course;
  normalPrice: number;
  bundlePrice: number;
  saving: number;
}

export interface ReviewImage {
  src: string;
  text: string;
  width: number;
  height: number;
}
