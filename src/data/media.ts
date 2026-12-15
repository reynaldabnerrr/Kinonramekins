export const videos = [
  { slug: "brown-butter-cookie", title: "Brown Butter Cookie", course: "3" },
  { slug: "levain-cookie", title: "Levain Cookie", course: "2" },
  { slug: "basque-cheesecake", title: "Basque Cheesecake", course: "29" },
  { slug: "tiramisu", title: "Tiramisu", course: "30" },
  { slug: "crunchy-cookies", title: "Crunchy Cookies", course: "4" },
];

const reviewMessages = [
  "Kak ini kelas ke 3 akuu di kamu. Jujurrrr resep kamu gada yang gagal sama sekaliii bener bener enakk poll semua nyaa kak. Makacih banyakkkk yaa kak udah ciptain kelas yang harga nya super murah ini.",
  "Ketagihan sama resep sis. Memang beda dgn yg luar2. Ini ud pasti enakk. Yg free kdng masi kurang.",
  "Siapp, resep browniesnya sama carrot cakenya enak banget ci.",
  "Kemaren cookiesnya enak banget. Aku bikin utk hampers birthday anakku. Banyak yg repeat order.",
  "Sudah 5 kalau tdk salah aku ikutin kelasnya kak semua enak gak ada yg gagal. Ini kelas ke 6. Terima kasih ya kak sudah menciptakan resep2 terbaik yg anti gagal, berkah selalu.",
  "Kakkkkkk ini mah salah satu class online yg detailll bgttt dan mudah dimengerti. Suka bgt sama penjelasannyaa.",
  "Aku cocok bgt ma Resep2 nya ci. Aku yg biasanya suka zonk nyoba resep2, cuma disini langsung berhasil.",
  "Kemarin yang burnt cheese cake laku sampe puluhan loyang kak. Sekarang mau brownienyaaah.",
  "kaa chev makasii banyaak yaa, sukaa bgt sm hasil2nya ka chev. gasabar nunggu menu laiinn kaa.",
  "Aku suka bgt videomu kaak, super detail, makasih yaaa.",
  "Enakkk bgttt gaada yg gagal resepnya kinon, banjir pujian dari cust ka.",
  "Ciii. Tiap open PO selalu bersyukur ketemu IG kinon huhu. Selaluuu ingettt resep levain ini bener2 best bangeeettttt.",
  "Saya tidak bisa berpaling dari resep kelas. Beberap kelas dari pengajar lain, menurut saya kelas cookies disini yang resepnya terbaik, terenak.",
  "Aku ketagihan buat beli resepnya kak, secintaaa itu sama resep2nyaaaa. Semuanya aku jualin pada sukaa wkwkw. Jadi aku jualin semua resep2 dari kakak.",
  "Suka bgt dpt resep dsini kak, hasilnya enak2. Dan resepnya jg detail bgt semuanyaa.",
  "Makasih ya ka. Resepny bener2 kepake semuaaa.",
];

export const reviews = reviewMessages.map((text, index) => ({
  src: `/reviews/IMG_${6424 + index}.jpeg`,
  number: index + 1,
  text,
}));
