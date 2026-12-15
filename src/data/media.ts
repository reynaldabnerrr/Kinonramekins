export const videos = [
  { slug: "brown-butter-cookie", title: "Brown Butter Cookie", course: "3" },
  { slug: "levain-cookie", title: "Levain Cookie", course: "2" },
  { slug: "basque-cheesecake", title: "Basque Cheesecake", course: "29" },
  { slug: "tiramisu", title: "Tiramisu", course: "30" },
  { slug: "crunchy-cookies", title: "Crunchy Cookies", course: "4" },
];

const reviewEntries = [
  {
    width: 895,
    height: 545,
    text: "Kak ini kelas ke 3 akuu di kamu. Jujurrrr resep kamu gada yang gagal sama sekaliii bener bener enakk poll semua nyaa kak. Makacih banyakkkk yaa kak udah ciptain kelas yang harga nya super murah ini.",
  },
  {
    width: 938,
    height: 274,
    text: "Ketagihan sama resep sis. Memang beda dgn yg luar2. Ini ud pasti enakk. Yg free kdng masi kurang.",
  },
  {
    width: 933,
    height: 164,
    text: "Siapp, resep browniesnya sama carrot cakenya enak banget ci.",
  },
  {
    width: 927,
    height: 200,
    text: "Kemaren cookiesnya enak banget. Aku bikin utk hampers birthday anakku. Banyak yg repeat order.",
  },
  {
    width: 963,
    height: 590,
    text: "Sudah 5 kalau tdk salah aku ikutin kelasnya kak semua enak gak ada yg gagal. Ini kelas ke 6. Terima kasih ya kak sudah menciptakan resep2 terbaik yg anti gagal, berkah selalu.",
  },
  {
    width: 949,
    height: 279,
    text: "Kakkkkkk ini mah salah satu class online yg detailll bgttt dan mudah dimengerti. Suka bgt sama penjelasannyaa.",
  },
  {
    width: 920,
    height: 225,
    text: "Aku cocok bgt ma Resep2 nya ci. Aku yg biasanya suka zonk nyoba resep2, cuma disini langsung berhasil.",
  },
  {
    width: 911,
    height: 324,
    text: "Kemarin yang burnt cheese cake laku sampe puluhan loyang kak. Sekarang mau brownienyaaah.",
  },
  {
    width: 922,
    height: 329,
    text: "kaa chev makasii banyaak yaa, sukaa bgt sm hasil2nya ka chev. gasabar nunggu menu laiinn kaa.",
  },
  {
    width: 836,
    height: 171,
    text: "Aku suka bgt videomu kaak, super detail, makasih yaaa.",
  },
  {
    width: 941,
    height: 209,
    text: "Enakkk bgttt gaada yg gagal resepnya kinon, banjir pujian dari cust ka.",
  },
  {
    width: 941,
    height: 521,
    text: "Ciii. Tiap open PO selalu bersyukur ketemu IG kinon huhu. Selaluuu ingettt resep levain ini bener2 best bangeeettttt.",
  },
  {
    width: 942,
    height: 474,
    text: "Saya tidak bisa berpaling dari resep kelas. Beberap kelas dari pengajar lain, menurut saya kelas cookies disini yang resepnya terbaik, terenak.",
  },
  {
    width: 955,
    height: 455,
    text: "Aku ketagihan buat beli resepnya kak, secintaaa itu sama resep2nyaaaa. Semuanya aku jualin pada sukaa wkwkw. Jadi aku jualin semua resep2 dari kakak.",
  },
  {
    width: 913,
    height: 227,
    text: "Suka bgt dpt resep dsini kak, hasilnya enak2. Dan resepnya jg detail bgt semuanyaa.",
  },
  {
    width: 961,
    height: 456,
    text: "Makasih ya ka. Resepny bener2 kepake semuaaa.",
  },
];

export const reviews = reviewEntries.map((entry, index) => ({
  ...entry,
  src: `/reviews/IMG_${6424 + index}.webp`,
  number: index + 1,
}));
