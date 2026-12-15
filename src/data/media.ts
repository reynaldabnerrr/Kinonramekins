export const videos = [
  { slug: "brown-butter-cookie", title: "Brown Butter Cookie", course: "3" },
  { slug: "levain-cookie", title: "Levain Cookie", course: "2" },
  { slug: "basque-cheesecake", title: "Basque Cheesecake", course: "29" },
  { slug: "tiramisu", title: "Tiramisu", course: "30" },
  { slug: "crunchy-cookies", title: "Crunchy Cookies", course: "4" },
];

export const reviews = Array.from({ length: 16 }, (_, index) => ({
  src: `/reviews/IMG_${6424 + index}.jpeg`,
  number: index + 1,
}));

export const featuredReviews = [0, 5, 7, 9, 12, 14];
