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
  badge: string | null;
  tags?: CourseTag[];
  bundleWith?: { courseId: string; bundlePrice: number; label?: string };
}

export interface BundleDeal {
  label: string;
  first: Course;
  second: Course;
  normalPrice: number;
  bundlePrice: number;
  saving: number;
}
