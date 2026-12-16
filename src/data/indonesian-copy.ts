// Translate known seed copy on read so published edits in Studio take precedence.
const translations = new Map<string, string>([
  [
    "Soft cookie dengan wangi manis vanila, tekstur bagian luar lebih kering dan bagian tengah soft.",
    "Kue kering beraroma vanila dengan bagian luar yang lebih kering dan bagian tengah yang lembut.",
  ],
  [
    "Edible chocolate chip cookie dough filling, blue cookie dough, baking perfectly round cookies",
    "Isian adonan keping cokelat yang bisa langsung dimakan, adonan kue berwarna biru, dan teknik memanggang kue agar bulat merata.",
  ],
  [
    "Giant soft cookie, crunchy crust, gooey centers. Cokelat premium dengan tekstur dari walnut. Lengkap dengan opsi Gluten Free & Regular.",
    "Kue kering berukuran besar dengan bagian luar renyah dan bagian tengah lembut. Cokelat premium dan kacang kenari memberi tekstur. Tersedia versi biasa dan bebas gluten.",
  ],
  [
    "Soft cookie ala Levain dengan chocolate chip premium dan walnut. Lengkap dengan opsi Gluten Free & Regular.",
    "Adonan ala Levain dengan keping cokelat premium dan kacang kenari, dalam versi biasa dan bebas gluten.",
  ],
  [
    "Chewy, nutty, sweet and savory. Satu rasa yang dapat dibuat menjadi 2 bentuk dengan cara berbeda: classic chewy cookie atau thin cookie (gepeng).",
    "Kue bertekstur kenyal dengan aroma kacang serta rasa manis dan gurih. Satu adonan bisa dibuat menjadi kue kenyal klasik atau kue tipis berkerut.",
  ],
  [
    "Adonan brown butter dengan potongan cokelat, dibuat dalam dua versi: classic chewy dan thin-crinkly.",
    "Adonan mentega kecokelatan dengan potongan cokelat, dibuat dalam versi kenyal klasik dan versi tipis berkerut.",
  ],
  [
    "Light, crunchy, brittle. Tahan lama untuk penyimpanan jangka panjang, dengan opsi Gluten Free & Regular.",
    "Ringan, renyah, mudah dipatahkan, dan tahan disimpan. Tersedia versi biasa dan bebas gluten.",
  ],
  [
    "Cookie dough 2 versi: Classic & Double Chocolate, Salted Caramel Sauce (versatile). Lengkap dengan opsi Gluten Free & Regular.",
    "Adonan kue klasik dan cokelat ganda, serta saus karamel asin serbaguna. Tersedia versi biasa dan bebas gluten.",
  ],
  [
    "Tangy, tender crumbs, red velvet cake in a cookie dengan crunchy crinkle crust. Bisa dibuat polos tanpa filling.",
    "Kue red velvet dengan rasa sedikit asam, bagian dalam lembut, dan permukaan renyah berkerut. Bisa dibuat tanpa isian.",
  ],
  [
    "Red velvet cookie dough (tanpa perisa/pasta), cream cheese filling",
    "Adonan red velvet tanpa perisa atau pasta, dengan isian keju krim.",
  ],
  [
    "No-mixer recipe. Soft baked cookie dengan moist chewy centers dan crunchy crust. Base adonan dapat dimodifikasi dengan mengganti topping.",
    "Resep tanpa mikser untuk kue dengan bagian tengah lembap dan kenyal serta permukaan renyah. Taburannya bisa diganti sesuai selera.",
  ],
  [
    "Caramelized white chocolate (dari white chocolate biasa, versatile), adonan base rasa matcha & deep cocoa",
    "Membuat karamel dari cokelat putih biasa untuk berbagai olahan, serta adonan dasar rasa matcha dan kakao pekat.",
  ],
  [
    "Chewy, minty flavor, brownie-like crumbs dengan isian marshmallow.",
    "Kue kenyal rasa pepermin dengan tekstur seperti brownies dan isian marshmallow.",
  ],
  [
    "Cookie cokelat peppermint bertekstur seperti brownie dengan isian marshmallow.",
    "Adonan kue cokelat pepermin bertekstur brownies dengan isian marshmallow.",
  ],
  [
    "Soft, cakey, warm, dan wangi rempah, dengan maple glaze.",
    "Kue lembut bertekstur bolu dengan aroma rempah hangat dan lapisan gula mapel.",
  ],
  [
    "Gingerbread cookie dough, maple glaze",
    "Adonan kue jahe berbumbu dan lapisan gula mapel.",
  ],
  [
    "Chewy, gluten-free, bertekstur dengan topping rolled oats. Bisa dikreasikan dengan topping lain. Tersedia takaran tepung terigu biasa.",
    "Kue bebas gluten bertekstur kenyal dengan taburan oat pipih. Taburan bisa diganti. Tersedia takaran untuk tepung terigu biasa.",
  ],
  [
    "Chewy oatmeal cookie dengan chocolate chip dan topping rolled oats. Ada takaran untuk versi gluten-free dan tepung terigu biasa.",
    "Kue oat kenyal dengan keping cokelat dan taburan oat pipih, dalam versi bebas gluten dan versi tepung terigu biasa.",
  ],
  [
    "Gluten-free. Dapat dibuat menjadi 2 tekstur: chewy atau crunchy brittle, atau menjadi kue kering (cut-out cracker style). Tersedia takaran untuk tepung terigu biasa (regular).",
    "Resep bebas gluten yang bisa dibuat kenyal, tipis renyah, atau dicetak menjadi biskuit kering. Tersedia takaran untuk tepung terigu biasa.",
  ],
  [
    "Dark chocolate, almond, dan oatmeal dalam bentuk chewy bark, crunchy brittle, atau cut-out cracker.",
    "Cokelat hitam, almon, dan oat diolah menjadi kepingan kenyal, kepingan renyah, atau biskuit cetak.",
  ],
  [
    "Gluten-free. Thumbprint dan crisscross bertekstur crunchy untuk penyimpanan dalam toples; bars bertekstur fudgy dan disimpan dingin. Tersedia takaran tepung terigu biasa.",
    "Resep bebas gluten. Kue berlekuk dan kue bermotif silang bertekstur renyah dan bisa disimpan dalam stoples. Versi potong bertekstur padat dan lembut serta disimpan dingin. Tersedia takaran untuk tepung terigu biasa.",
  ],
  [
    "Gluten-free Peanut Butter Cookie Dough, dapat dibuat menjadi 3 jenis cookie: Thumbprint Peanut Butter & Jelly, Classic Crisscross, dan Peanut Butter & Jelly Chocolate Bars",
    "Adonan selai kacang bebas gluten untuk tiga varian: Thumbprint Peanut Butter & Jelly, Classic Crisscross, dan Peanut Butter & Jelly Chocolate Bars.",
  ],
  [
    "Gluten-free, eggless recipe. Renyah dan gurih, tahan lama untuk penyimpanan dalam toples. Tersedia takaran tepung terigu biasa.",
    "Resep bebas gluten dan tanpa telur. Hasilnya renyah, gurih, dan tahan disimpan dalam stoples. Tersedia takaran untuk tepung terigu biasa.",
  ],
  [
    "Better Butter, 3 Cheese & Green Onion, Parmesan Garlic & Herbs Cookie",
    "Tiga varian kue gurih: Better Butter, tiga keju dengan daun bawang, dan parmesan dengan bawang putih serta rempah.",
  ],
  [
    "Gluten-free, no-mixer recipe. Cookie padat dan chewy dengan crunchy crust; banana bread padat dan moist. Cookie dengan topping cheesecake disimpan dingin. Tersedia takaran tepung terigu biasa.",
    "Resep bebas gluten dan tanpa mikser. Kue pisangnya padat dan kenyal dengan permukaan renyah. Roti pisangnya padat dan lembap. Simpan kue berlapis kue keju dalam keadaan dingin. Tersedia takaran untuk tepung terigu biasa.",
  ],
  [
    "Chewy banana cookie, cheesecake brûlée topping, classic banana bread",
    "Kue pisang kenyal, lapisan kue keju dengan gula bakar, dan roti pisang klasik.",
  ],
  [
    "No-mixer recipe. Crunchy dan tahan lama untuk penyimpanan jangka panjang. Bisa dimodifikasi dengan rasa dan filling lain. Lengkap dengan opsi Gluten-Free & Regular.",
    "Resep tanpa mikser untuk kue renyah yang tahan disimpan. Rasa dan isian bisa disesuaikan. Tersedia versi biasa dan bebas gluten.",
  ],
  [
    "Dark Chocolate Orange Sandwich Cookie, Matcha Black Sesame Sandwich Cookie, Hojicha White Chocolate Sandwich Cookie",
    "Kue kering isi dalam tiga rasa: cokelat hitam dan jeruk, matcha dan wijen hitam, serta hojicha dan cokelat putih.",
  ],
  [
    "Chocolate cookie yang buttery dan crunchy, dengan mint cream filling dan dark chocolate coating. Lengkap dengan opsi Gluten-Free & Regular.",
    "Kue cokelat renyah dengan rasa mentega, isian krim mint, dan lapisan cokelat hitam. Tersedia versi biasa dan bebas gluten.",
  ],
  [
    "Buttery & crunchy chocolate cookie base, mint cream filling, dark chocolate coating",
    "Adonan kue cokelat mentega yang renyah, isian krim mint, dan lapisan cokelat hitam.",
  ],
  [
    "Padat, fudge-like, deep chocolate, moist, dengan crunchy top crust.",
    "Brownies cokelat pekat dengan bagian tengah padat dan lembap serta permukaan renyah.",
  ],
  [
    "Fudge brownie berbahan dark chocolate dan sea salt, dengan bagian tengah padat dan lapisan atas renyah.",
    "Brownies berbahan cokelat hitam dan garam laut, dengan bagian tengah padat dan lapisan atas renyah.",
  ],
  [
    "Padat dan fudgy, manis dan asam dari baked cheesecake. Disajikan dalam keadaan dingin.",
    "Brownies padat dan lembut berpadu dengan rasa manis dan sedikit asam dari kue keju panggang. Disajikan dingin.",
  ],
  [
    "Adonan Red Velvet fudge base (tanpa perisa/ pasta red velvet), cheesecake topping, marbling method",
    "Adonan dasar red velvet tanpa perisa atau pasta, lapisan kue keju, dan teknik membuat motif marmer.",
  ],
  [
    "Gluten-free chewy brownie dengan shiny crust, padat dan lembap. Versi brittle crunchy dan kering. No-mixer recipe, tersedia takaran tepung terigu biasa.",
    "Brownies bebas gluten yang kenyal, padat, dan lembap dengan permukaan mengilap. Versi tipisnya kering dan renyah. Dibuat tanpa mikser dan tersedia takaran untuk tepung terigu biasa.",
  ],
  [
    "Chewy brownie matcha–white chocolate dan dark chocolate, serta crunchy brownie brittle. Ada takaran untuk versi gluten-free dan tepung terigu biasa.",
    "Brownies kenyal rasa matcha dengan cokelat putih, brownies cokelat hitam, serta brownies tipis renyah. Tersedia versi bebas gluten dan versi tepung terigu biasa.",
  ],
  [
    "Pelajari poolish starter, windowpane kneading, handling high hydration dough, dan cara mengisi adonan dengan filling basah dan kering.",
    "Pelajari cara membuat biang roti, menguleni hingga adonan bisa direntangkan tipis, menangani adonan berkadar air tinggi, dan menambahkan isian basah maupun kering.",
  ],
  [
    "Poolish starter, windowpane kneading, cara handling high hydration dough, filling keju susu, cara mengisi adonan dengan filling basah dan kering",
    "Biang roti metode poolish, uji selaput tipis saat menguleni, penanganan adonan berkadar air tinggi, isian keju susu, serta cara memasukkan isian basah dan kering.",
  ],
  [
    "Adonan milk bread (windowpane kneading dengan mixer), rounding adonan, shaping dan pemanggangan untuk 5 macam roti: Roti manis, Roti kasur, Roti sisir, Bread bowl, dan Cinnamon Rolls (+ cream cheese frosting).",
    "Menguleni adonan roti susu dengan mikser hingga bisa direntangkan tipis, membulatkan, membentuk, dan memanggang lima jenis roti: roti manis, roti kasur, roti sisir, mangkuk roti, dan roti gulung kayu manis dengan olesan keju krim.",
  ],
  [
    "Soft dan buttery, kombinasi asin dan manis. Adonan brioche dapat digunakan untuk bentuk roti lain, dengan topping atau filling sesuai selera.",
    "Roti lembut dengan rasa mentega serta perpaduan asin dan manis. Adonan brioche bisa dibentuk menjadi roti lain dengan taburan atau isian sesuai selera.",
  ],
  [
    "Express brioche dough, milky mayonnaise filling, nori floss topping",
    "Adonan brioche cepat, isian mayones susu, dan taburan abon dengan nori.",
  ],
  [
    "Beginner level, dibuat dengan hand mixer. Tanpa butter, susu, dan telur. Vegan-Friendly Recipe.",
    "Resep untuk pemula, dibuat dengan mikser tangan. Tanpa mentega, susu, dan telur. Cocok untuk pola makan vegan.",
  ],
  [
    "Classic NY-Style Plain Bagel, Everything Bagel, Smoked Beef & Cheddar Bagel, Matcha Cranberry White Chocolate Bagel, Double Chocolate Bagel, Blueberry Cream Cheese Bagel, [NEW] Salted Butter Bagel",
    "Bagel polos klasik ala New York, bagel aneka biji, daging asap dan keju cheddar, matcha dengan kranberi dan cokelat putih, cokelat ganda, bluberi dengan keju krim, serta [BARU] bagel mentega asin.",
  ],
  [
    "Buttery, flaky, moist & doughy centers, crunchy crust. No-mixer recipe, tersedia opsi vegan. Bisa dimodifikasi dengan rasa dan topping lain.",
    "Scone beraroma mentega dengan lapisan rapuh, bagian tengah lembap dan lembut, serta permukaan renyah. Dibuat tanpa mikser dan tersedia pilihan vegan. Rasa dan taburannya bisa diganti.",
  ],
  [
    "Plain Scones, Earl Grey Scones + Vanilla Glaze, Triple Chocolate Sea Salt Scones, Bacon & Cheddar Scones",
    "Scone polos, scone Earl Grey berlapis gula vanila, scone tiga cokelat dengan garam laut, serta scone bacon dan keju cheddar.",
  ],
  [
    "Choux au Craquelin dengan cookie topping dan variasi cream puff filling. Lengkap dengan opsi Gluten-Free & Regular.",
    "Kue sus dengan lapisan kue kering renyah dan beberapa pilihan isian krim. Tersedia versi biasa dan bebas gluten.",
  ],
  [
    "Basic choux pastry, cookie topping, pastry cream/ vla (versatile), cream puff filling + variasi Deluxe Chocolate & Matcha",
    "Adonan dasar sus, lapisan kue kering, vla serbaguna, serta isian krim dalam varian cokelat dan matcha.",
  ],
  [
    "Flaky, crispy, kulit berlapis-lapis dan renyah dengan filling egg custard lembut dan creamy. No-mixer recipe. Adonan puff pastry bisa digunakan untuk bentuk lain.",
    "Kulit pastri berlapis dan renyah dengan isian krim telur yang lembut. Dibuat tanpa mikser. Adonan pastri bisa dibentuk menjadi variasi lain.",
  ],
  [
    "Rough puff pastry dough (versatile), egg custard filling",
    "Adonan pastri berlapis dengan metode cepat untuk berbagai bentuk, serta isian krim telur.",
  ],
  [
    "Classic Carrot Cake dengan almond crumble dan brown butter cream cheese frosting. Lengkap dengan opsi Gluten-Free & Regular.",
    "Kue wortel klasik dengan taburan remah almon serta olesan keju krim dan mentega kecokelatan. Tersedia versi biasa dan bebas gluten.",
  ],
  [
    "Classic Carrot Cake, almond crumble topping, brown butter cream cheese frosting",
    "Kue wortel klasik, taburan remah almon, serta olesan keju krim dan mentega kecokelatan.",
  ],
  [
    "Naturally gluten-free, tidak menggunakan tepung. No-mixer recipe, dengan tips modifikasi matcha, cookies & cream, dark chocolate, dan ube.",
    "Kue keju tanpa tepung yang secara alami bebas gluten. Dibuat tanpa mikser, dengan panduan variasi matcha, biskuit dan krim, cokelat hitam, serta ubi ungu.",
  ],
  [
    "Classic Basque Cheesecake, Lotus Biscoff Basque Cheesecake. Tips modifikasi: Matcha Cheesecake, Cookies & Cream Cheesecake, Dark Chocolate Cheesecake, Ube Cheesecake.",
    "Kue keju Basque klasik dan Lotus Biscoff, disertai cara membuat varian matcha, biskuit dan krim, cokelat hitam, serta ubi ungu.",
  ],
  [
    "Ladyfingers from scratch dengan mascarpone cream filling. Lengkap dengan opsi Gluten-Free & Regular.",
    "Biskuit jari dibuat dari awal dan dipadukan dengan isian krim mascarpone. Tersedia versi biasa dan bebas gluten.",
  ],
  [
    "Ladyfingers from scratch, mascarpone cream filling, assembly",
    "Membuat biskuit jari, menyiapkan isian krim mascarpone, dan menyusun tiramisu.",
  ],
  [
    "Moist dark chocolate butter cake dengan dark chocolate fudge filling, dark cocoa syrup, dan penyusunan 11 lapis.",
    "Kue mentega cokelat hitam yang lembap dengan isian cokelat pekat dan sirup kakao, disusun menjadi 11 lapis.",
  ],
  [
    "Moist Dark Chocolate Butter Cake, Dark Chocolate Fudge Filling, Dark Cocoa Syrup, 11 Layers Assembly",
    "Membuat kue mentega cokelat hitam, isian cokelat pekat, dan sirup kakao, lalu menyusunnya menjadi 11 lapis.",
  ],
  [
    "London Chocolate Cake: dark chocolate butter cake, whipped salted caramel, extra dark chocolate fudge, dan chocolate ganache cover dalam 10 lapis.",
    "London Chocolate Cake memadukan kue mentega cokelat hitam, karamel asin kocok, isian cokelat ekstra pekat, dan lapisan ganache cokelat dalam 10 lapis.",
  ],
  [
    "Moist Dark Chocolate Butter Cake, Whipped Salted Caramel, Extra Dark Chocolate Fudge Filling, Dark Cocoa Syrup, 10 layers assembly, Chocolate Ganache Cover",
    "Kue mentega cokelat hitam yang lembap, karamel asin kocok, isian cokelat ekstra pekat, sirup kakao, penyusunan 10 lapis, dan lapisan luar ganache cokelat.",
  ],
  [
    "Dark Chocolate Sponge Cake metode chiffon, Mint Chocolate Cream, Chocolate Ganache, Dark Chocolate Syrup, serta Assembly & Decoration.",
    "Bolu cokelat hitam metode sifon dengan krim cokelat mint, ganache cokelat, dan sirup cokelat hitam. Pelajari juga cara menyusun dan menghiasnya.",
  ],
  [
    "Dark Chocolate Sponge Cake – Chiffon Method, Mint Chocolate Cream, Chocolate Ganache, Dark Chocolate Syrup, Assembly & Decoration",
    "Membuat bolu cokelat hitam dengan metode sifon, krim cokelat mint, ganache cokelat, dan sirup cokelat hitam, lalu menyusun dan menghias kue.",
  ],
  [
    "Sweet dan tangy, tanpa menggunakan perisa atau pasta red velvet.",
    "Rasanya manis dan sedikit asam. Dibuat tanpa perisa atau pasta red velvet.",
  ],
  [
    "Red Velvet pie crust, no-bake cheesecake filling, nougat topping",
    "Kulit pai red velvet, isian kue keju tanpa panggang, dan taburan nougat.",
  ],
  [
    "Bundling dua menu: Brown Butter Chocolate Cookie Birthday Cake dan Cookie Bars.",
    "Paket dua menu: Brown Butter Chocolate Cookie Birthday Cake dan Cookie Bars.",
  ],
  [
    "Brown butter, brown butter cookie dough, whipped dark chocolate ganache (versatile), decoration cookie cake",
    "Membuat mentega kecokelatan, adonan kue berbahan mentega kecokelatan, ganache cokelat hitam kocok serbaguna, dan hiasan kue.",
  ],
  [
    "Brown butter chocolate cookie bars.",
    "Kue cokelat potong berbahan mentega kecokelatan.",
  ],
  [
    "Checkout lewat WhatsApp",
    "Pesan lewat WhatsApp",
  ],
  [
    "Panduan mengatasi masalah saat baking",
    "Panduan mengatasi masalah saat membuat kue",
  ],
  [
    "Video resep step-by-step diunggah ke Google Drive dan bisa kamu akses lewat email kapan saja tanpa batas waktu. Konsultasinya juga jalan terus di grup WhatsApp per menu, tanpa batas waktu.",
    "Video resep langkah demi langkah bisa kamu buka kapan saja di Google Drive melalui alamat surelmu. Akses video dan konsultasi di grup WhatsApp tiap menu berlaku tanpa batas waktu.",
  ],
  [
    "Di Google Drive sudah ada video resep step-by-step lengkap dengan penjelasan audio yang bisa diputar sambil baking, panduan troubleshooting (solusi masalah yang sering muncul), resep tertulis lengkap, serta daftar alat dan bahan beserta rekomendasi mereknya.",
    "Di Google Drive tersedia video resep dengan penjelasan suara yang bisa kamu ikuti saat membuat kue, panduan mengatasi masalah, resep tertulis, serta daftar alat dan bahan beserta rekomendasi merek.",
  ],
  [
    "Buka setiap saat, jadi kamu bisa gabung kapan aja. Semua materinya online—begitu pembayaran beres, kamu langsung diundang ke folder Google Drive sesuai menu dan masuk grup WhatsApp untuk konsultasi tanpa batas.",
    "Pendaftaran dibuka setiap saat. Setelah pembayaran selesai, kamu akan diundang ke folder Google Drive sesuai menu dan ke grup WhatsApp untuk konsultasi tanpa batas waktu.",
  ],
  [
    "Bakingnya kapan?",
    "Kapan saya bisa mulai membuat kue?",
  ],
  [
    "Semua pendaftaran lewat WhatsApp Business @kinonramekins di +62 895-2245-3978 (bisa langsung dari keranjang di website ini atau link bio Instagram @kinonramekins). Admin bakal bantu proses pembayaran dan kirim video panduan cara akses Google Drive setelah kamu daftar.",
    "Daftar melalui WhatsApp Business Kinonramekins di +62 895-2245-3978. Kamu bisa memulai dari keranjang di situs ini atau dari tautan di profil Instagram @kinonramekins. Admin akan membantu proses pembayaran dan mengirim video panduan untuk mengakses Google Drive.",
  ],
  [
    "Menu yang available apa aja?",
    "Menu apa saja yang tersedia?",
  ],
  [
    "Semua menu yang tersedia bisa kamu cek langsung di halaman Menu website ini, di Menu Book, atau highlight \"Menu\" di Instagram @kinonramekins. Kalau ada menu baru, selalu diumumkan lewat Instagram Story.",
    "Lihat daftar menu di halaman Menu situs ini, buku menu, atau sorotan “Menu” di Instagram @kinonramekins. Menu baru diumumkan melalui Cerita Instagram.",
  ],
  [
    "Ada zoom session / live demo?",
    "Apakah ada sesi Zoom atau peragaan langsung?",
  ],
  [
    "Saat ini belum ada jadwal live demo atau Zoom karena video panduannya sudah dibuat sedetail mungkin. Kalau mau tanya-tanya sambil baking, bisa langsung chat di grup WhatsApp tanpa batas waktu (fast response di jam kerja)—nggak perlu repot cocokin jadwal.",
    "Saat ini belum ada jadwal Zoom atau peragaan langsung. Kamu bisa mengikuti video panduan kapan saja dan bertanya di grup WhatsApp tanpa batas waktu. Admin merespons lebih cepat pada jam kerja.",
  ],
  [
    "Selama baking jika ada yang membingungkan saat praktik, apakah bisa dibantu?",
    "Apakah saya bisa bertanya saat praktik?",
  ],
  [
    "Bisa banget! Justru disarankan buat kirim live update ke grup WhatsApp—tinggal kirim foto atau video adonan yang lagi kamu bikin, nanti langsung kami bantu cek progresnya.",
    "Bisa. Kirim foto atau video adonan yang sedang kamu buat ke grup WhatsApp supaya kami bisa melihat perkembangannya dan membantumu.",
  ],
]);

export function indonesianCopy(text: string) {
  return translations.get(text) ?? text;
}
