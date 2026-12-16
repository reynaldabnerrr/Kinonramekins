export const videos = [
  {
    slug: "brown-butter-cookie",
    course: "3",
    sha1: "b90947ea1d5bec678cfc130510da36fe548f5baf",
    posterId: "image-9031368e63857207666363771baab78c8b894442-720x1280-jpg",
  },
  {
    slug: "levain-cookie",
    course: "2",
    sha1: "b44d4279779dbe02abcebe9d4879a7bdfde453c6",
    posterId: "image-5aa8d996e04fdf40eb2ed50f79b0e6b8813866ea-720x1280-jpg",
  },
  {
    slug: "basque-cheesecake",
    course: "29",
    sha1: "3e8f9142a6d459463d41f9c17c9e0255359e5737",
    posterId: "image-ec24760f8d8b833c88d7a8412049f3770f62c582-720x1280-jpg",
  },
  {
    slug: "tiramisu",
    course: "30",
    sha1: "3fd0b1da7e1e3f64993df3871e2a0bbfe782b12f",
    posterId: "image-ffa051178ae7b37af372f9be238b8e800c8ccf22-720x1280-jpg",
  },
  {
    slug: "crunchy-cookies",
    course: "4",
    sha1: "6a4f06129ffb483cae4b4b7e94e867eb7a0b72ee",
    posterId: "image-3c6f9c7d624a892d7c0b65e0d334b33f15d2f340-720x900-jpg",
  },
];

export function previewAssets(clip) {
  const source = "https://cdn.sanity.io";
  const dataset = "2oz5bxaq/production";
  return [
    {
      _id: `file-${clip.sha1}-mp4`,
      _type: "sanity.fileAsset",
      url: `${source}/files/${dataset}/${clip.sha1}.mp4`,
      filename: clip.slug + ".mp4",
      mimeType: "video/mp4",
    },
    {
      _id: clip.posterId,
      _type: "sanity.imageAsset",
      url: `${source}/images/${dataset}/${clip.posterId.slice(6, -4)}.jpg`,
      filename: clip.slug + ".jpg",
      mimeType: "image/jpeg",
    },
  ];
}
