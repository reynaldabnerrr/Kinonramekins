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
  bundleWith?: { courseId: string; bundlePrice: number; label?: string };
}
