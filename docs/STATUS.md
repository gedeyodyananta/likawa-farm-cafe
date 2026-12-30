# Status

## Detail hidangan

Menu dan pilihan beranda memakai dialog native yang sama. Pada ponsel detail naik dari bawah, pada desktop foto dan teks tampil berdampingan. Deskripsi ID/EN dan harga masih sementara sebagaimana dicatat di docs/CONTENT.md. Setiap dialog hidangan menampilkan ikon Instagram dan label `likawafarmcafe` tanpa garis pemisah; CTA di bawah daftar Menu tetap `Tanyakan ketersediaan menu` / `Ask about menu availability`. Tab kategori memakai skala halus pada label dalam tanpa latar persegi panjang atau bayangan.

Pergeseran `padding-left: 9px` dan transisi `padding` pada `.dish:is(:hover, .chosen)` dihapus karena sempat menyempitkan nama hidangan dan membungkusnya ke dua baris setelah diketuk (`Salted Caramel Latte` di 360 px EN, `Pisang Goreng Gula Aren` di 390 dan 393 px EN). Tombol tutup `#tasting .dismiss` diperhalus menjadi lingkaran gading transparan 44 × 44 px dengan garis tepi tipis, ikon silang 18 × 18 px terpusat, dan gaya fokus bawaan tetap utuh.

`npm run lint`, `npm run check`, `npm run build`, dan `node tests/dish-detail.mjs` lulus di WebKit dan Chromium pada 393 × 852 dan 1440 × 900 (ID/EN). Pemeriksaan tambahan tanpa tangkapan gambar memastikan tidak ada perubahan jumlah baris, lebar, ukuran huruf, atau `padding-left` sebelum dan sesudah status `.chosen` pada lebar 320, 360, 390, 393, 412, 760, dan 1440 px, ketukan nyata pada ketujuh hidangan di 360, 390, dan 393 px lulus tanpa pembungkusan ulang, serta geometri `#tasting .dismiss` tepat 44 × 44 px bulat dengan ikon terpusat (`dx = 0`, `dy = 0`) dan cincin fokus `outline: 3px solid` + `box-shadow: 0 0 0 6px`. Belum diuji dengan perangkat fisik atau pembaca layar.

## Visibilitas navbar

Gulir otomatis saat pergantian kategori dan pemulihan fragmen sempat dihitung sebagai gerakan pengguna sehingga header-hidden terpasang. Pada skenario pergantian cepat, posisi atas navbar berubah dari sekitar −70 px di ponsel dan −83 px di desktop menjadi 0 px setelah perbaikan. Header kini menyetel ulang posisi acuan selama navigasi kategori dan pemulihan riwayat. Listener dan timeline panel dibersihkan sebelum Astro mengganti halaman.

Uji regresi `node tests/navbar.mjs` lulus pada WebKit dan Chromium, ID/EN, 393 × 852 dan 1440 × 900. Pelacakan tambahan mencakup akhir welcome, perpindahan bahasa dan Back/Forward. Tidak ditemukan gaya inline GSAP yang tertinggal pada header setelah welcome atau pertumbuhan jumlah listener gulir aktif. Lint, check dan build lulus. Pengujian DOM melalui emulasi tanpa gambar atau rekaman.

## Harga usulan pada Menu

Tujuh harga contoh IDR hanya untuk pratinjau lokal. Semua belum terverifikasi dan tercatat di docs/CONTENT.md. Konfirmasi atau hapus sebelum publikasi. CTA ketersediaan dan label footer mengarah ke profil Instagram yang sama. Build dan pemeriksaan tipe lulus. WebKit ID/EN pada lebar 320, 393, 768 dan 1440 px menunjukkan harga sejajar tanpa benturan atau luapan horizontal. Perpindahan kategori dan dialog hidangan juga diperiksa.

## Perpindahan kategori Menu

Penanda kategori, baris pilihan, keterangan dan foto diperbarui bersama setelah gambar siap. Gerak berarah 280 ms memakai GSAP. Daftar tetap tersusun vertikal dan perpindahan ke bagian tujuan memakai gulir asli browser. Pilihan terbaru membatalkan hasil decode lama.

Uji khusus `node tests/category-motion.mjs` lulus di WebKit dan Chromium, ID/EN, 393 × 852 dan 1440 × 900. Cakupan meliputi dua arah, pilihan berulang setiap 52 ms, decode tertunda, sinkronisasi DOM, posisi indikator, tinggi dokumen, reduced motion, Back dan Forward. Lint, check dan build lulus. Pengujian melalui emulasi tanpa tangkapan layar atau video.

## Hero beranda setelah pembuka

Timeline di src/welcome.ts berlangsung 2.330 ms. Logo dan kertas selesai pada 1.745 ms. Panorama mulai saat kertas bergerak, lalu judul, teks, CTA dan informasi kunjungan selesai bertahap hingga 585 ms setelah kertas hilang. Pada ponsel kontrol panorama mendahului CTA, pada desktop urutannya terbalik.

WebKit dan Chromium pada 393 × 852 serta 1440 × 900, ID/EN, mencatat total 2.277–2.328 ms dan 572–598 ms setelah kertas hilang. Tinggi hero stabil selama transisi. Pemeriksaan DOM mencakup urutan gerak, pembersihan gaya, bahasa, Back dan reload. WebKit juga lulus interupsi setelah kertas hilang, reduced motion serta navigasi dari Menu. Format file, pemeriksaan tipe dan build lulus. Tanpa tangkapan gambar atau rekaman.

## Opening the Guestbook

Pembuka beranda ID/EN memakai SVG gunung yang sama dengan header, wordmark, dua lapisan kertas dan gerak foto serta judul. Durasi timeline 1,745 detik. Uji DOM tanpa gambar atau video pada WebKit dan Chromium, 393 × 852 serta 1440 × 900 dalam kedua bahasa, mengukur 1,705–1,748 detik. Pergantian bahasa, Back dan reload tidak mengulangi pembuka. WebKit juga lulus uji sentuhan, Tab, scroll, reduced motion sejak awal dan saat berjalan, masuk dari Menu, penyimpanan diblokir dan bundle terlambat. Jika skrip belum siap dalam 450 ms, pembuka dilewati. Lint, check dan build lulus. Belum ditinjau pada perangkat fisik. Preview tetap di http://127.0.0.1:4321/ dan perubahan tetap lokal.


## Buku Tamu Sandan, penyempurnaan gerak lokal

Rujukan saat ini adalah preview di http://127.0.0.1:4321/. Paket pratinjau sebelumnya mendahului perubahan gerak ini. Tidak ada tangkapan layar, rekaman, commit, push atau publikasi baru. Baseline 1be9216. Pembuka, siklus navigasi dan durasi dicatat di docs/PROJECT.md.

Lint, check, build sembilan halaman, test:motion tanpa rekaman dan test:inside lulus. Pengujian interaksi mencakup Chromium, WebKit dan Firefox. Uji tambahan WebKit ID/EN pada 393 × 852 dan 1440 × 900 memeriksa navigasi, ketukan berulang, tinggi dan opasitas FAQ, reduced motion serta gambar saat swap. Uji khusus WebKit memeriksa gambar Menu, Back, Forward, dan Escape selama decode tertunda. Uji sentuh Chromium kedua bahasa dijalankan tanpa bagian screenshot. Uji regresi durasi produksi FAQ tersimpan di tests/inside-motion.mjs.

Review independen terbatas pada kode dan log. Pengukuran browser menggunakan emulasi, tanpa iPhone fisik atau VoiceOver. Kehalusan visual tetap perlu dinilai langsung. Koneksi yang menunda gambar melebihi batas tunggu dapat membuat gambar tampil belakangan.

## Arsip perubahan sebelumnya

## Buku Tamu Sandan, penutup dan navigasi seluler

Revisi terakhir memadatkan footer tanpa ilustrasi. WebKit pada 393 × 852 mengukur tinggi footer 315 CSS px dan tinggi setiap tautan 44 px di ID dan EN. Uji sentuh kembali ke atas, Menu dan Back lulus. Semua halaman dirender ulang tanpa luapan horizontal. Lint, check dan build lulus setelah revisi footer. Review independen sebelumnya mencakup versi sebelum pemadatan footer.

Paket lokal terbaru ada di .qa/Sandan-393/index.html dan .qa/Sandan-393.zip. Isinya sembilan halaman penuh WebKit, enam detail navigasi, FAQ dan footer dalam dua bahasa, serta rekaman Chromium 1×. Viewport 393 × 852 CSS px, video 392 × 852 karena pembulatan encoder. Untuk merekam ulang di PowerShell gunakan `$env:WIDTH='393'; $env:TAKE='folio'; node tests/journey.mjs` saat preview aktif. Baseline 1be9216 tetap utuh, tanpa commit, push atau publikasi.

Tautan bio yang diberikan pengguna mengarah ke https://maps.app.goo.gl/eftVtLtoJae2pZmA6 dan membuka pin Likawa Farm Cafe. Footer dan Kunjungi memakai tautan tersebut. Navigasi tanpa foto, Instagram tanpa nama akun yang terlihat, dua FAQ dengan kontak langsung. Informasi fasilitas yang belum pasti diarahkan ke Instagram. Status ilustrasi, identitas dan informasi usaha dicatat di docs/CONTENT.md.

Lint, check, build, npm test, test:inside, test:motion dan uji sentuh mobile.mjs lulus. Dua reviewer Impeccable memeriksa tampilan dan gerak ID/EN. Pembuka 740 ms hanya pada kunjungan awal beranda dalam sesi tab, transisi halaman 280 ms. Setelah koreksi garis vertikal ikon FAQ, build, uji terarah dalam kedua mode gerak dan rekaman diperbarui. Bukti di .impeccable/review/motion/folio-* dan indicator-*. Pengujian memakai emulasi, belum mencakup iPhone fisik atau VoiceOver.

## Arsip revisi seluler sebelum konfirmasi Maps

Baseline 1be9216 tetap utuh. Rujukan terbaru untuk presentasi ada di .qa/Likawa-393/index.html dan .qa/Likawa-393.zip. Paket privat memuat sembilan halaman penuh WebKit pada skala 3×, dua keadaan navigasi dan rekaman 1× Chromium. Lebar viewport 393 CSS px, encoder Playwright menghasilkan video 392 × 852. Tidak ada publikasi. Banner, motif lingkaran pembuka dan audio dihapus sesuai permintaan. Asal materi dan batas verifikasi tetap di docs/CONTENT.md. Pin Maps belum tersedia.

Menu menampilkan kategori aktif dan hidangan yang bisa digeser. Keterangan di beranda mengikuti pilihan. Cerita memakai foto pembuka dan judul pada bidang hijau. Kunjungi menyatukan gambar teras dan jadwal. Penutup halaman dalam dipadatkan. Reviewer desain memeriksa komposisi ID/EN dan mengarahkan perbaikan inisial, status aktif dan jarak pada Kunjungi. Reviewer gerak mengonfirmasi sapuan buka dan tutup panel setelah koreksi interpolasi. Bukti ada di .impeccable/review/motion/393-*. Animasi lintas dokumen eksperimental dilepas setelah Firefox melaporkan kegagalan transisi. Gambar utama memakai preload responsif. Empat font lokal dibundel di stylesheet bersama agar navigasi tidak meminta berkas font terpisah.

Lint, check, build, npm test, test:inside dan test:motion lulus dalam iterasi ini. Uji tambahan node tests/mobile.mjs mencakup sentuhan, pemilihan gambar dan hidangan, dialog, menu, bahasa, Back, FAQ dan pengurangan gerak pada kedua bahasa. Axe Chromium tidak melaporkan pelanggaran dalam skenario yang diuji. Setelah pengemasan font, build dan rekaman diperbarui. Pengukuran delapan frame awal pada empat rute WebKit dan Chromium tidak menunjukkan perubahan tinggi judul. Pemuatan pertama bergantung pada browser dan jaringan. Pengujian menggunakan emulasi, tanpa iPhone fisik atau pembaca layar.

Untuk merekam ulang, jalankan preview pada 127.0.0.1 port 4321 lalu gunakan PowerShell `$env:WIDTH='393'`, `$env:TAKE='buku-tamu'` dan `node tests/journey.mjs`. Hasil ada di .qa/buku-tamu-393.webm. Arsip di bawah mewakili versi sebelumnya.

## Buku Tamu Sandan, implementasi lokal 30 Desember 2026

Arah kreatif disetujui. Versi implementasi ini masih menunggu tinjauan pengguna dan penasihat desain. Baseline 1be9216 tetap di HEAD dan arsip .qa/likawa-origin-1be9216.zip. Perubahan lokal sebelum implementasi diarsipkan di .qa/pre-implementation.zip. Tidak ada publikasi.

Pratinjau lokal di http://127.0.0.1:4321/ menggunakan noindex. Paket .qa/Likawa-Review.zip berisi index.html, 18 tangkapan halaman penuh ID/EN dan 404 bersama, serta sandan-1440.webm (46,00 detik) dan sandan-390.webm (53,88 detik). Putar tanpa audio pada 1×. Keduanya telah diputar dan ditinjau melalui sampel frame. Semua gambar dan kedua video berhasil dimuat dari berkas lokal. Untuk merekam ulang gunakan $env:TAKE='sandan' lalu node tests/journey.mjs.

Review Impeccable mengarahkan penyederhanaan navigasi, pemisahan kontrol dari ranting, penggantian foto galeri yang berulang, dan pemadatan penutup. Referensi visual lokal .qa/ref2.jpg (The Newt in Somerset) dan .qa/ref3.jpg (Heckfield Place). Reviewer gerak memeriksa rekaman per frame pada 390 × 844. Kilatan teks dan perubahan mendadak latar dialog telah diperbaiki dan diperiksa ulang. Bukti di .impeccable/review/motion/final-*. Hook PostToolUse dan Stop berhasil menjalankan pemindaian lewat simulasi masukan Codex pada perintah Windows di .codex/hooks.json, lihat .qa/codex-final.log. Pemicu otomatis sesi belum terverifikasi.

Lint, pemeriksaan tipe, build sembilan halaman, npm test, test:inside dan test:motion lulus. Chromium, Firefox dan WebKit diuji. Axe Chromium tidak menemukan pelanggaran di skenario yang diuji. Pergantian dokumen tetap memakai navigasi asli dengan animasi masuk ringan. Pada rekaman desktop gambar utama sempat menunggu pemuatan saat kembali ke beranda. Belum ada pengujian perangkat fisik, pembaca layar, atau pengukuran kinerja jaringan nyata. Ilustrasi, logo dan rincian usaha tetap membutuhkan konfirmasi sesuai docs/CONTENT.md.

## Studi desain Buku Tamu Sandan, 30 Desember 2026

Baseline HEAD dan referensi lokal origin/main sama di 1be9216. Arsip privat tersimpan di .qa/likawa-origin-1be9216.zip. Perubahan kerja sebelumnya dipertahankan. Pilihan arah Impeccable adalah Buku Tamu Sandan. Brief ada di PRODUCT.md. Pratinjau .qa/Buku-Tamu-Sandan.html memuat komposisi statis 1440 dan 390 px dengan lanjutan cerita. Gambar AI, logo dan naskah usulan bersifat sementara. Menunggu persetujuan tampilan lintas ukuran sebelum implementasi dan gerak.

Uji Chromium lokal memeriksa ukuran pembuka 320, 390, 1280 dan 1440 px. Kedua gambar di papan pratinjau termuat tanpa luapan horizontal pada 390 dan 1440 px. Kode situs tidak diubah pada tahap ini. Alur ID/EN, aksesibilitas, build dan gerak belum diuji ulang untuk arah baru.

M1–M8 prototype privat. Empat rute berpasangan ID/EN serta 404. Jalankan lewat localhost. Belum ada persetujuan publikasi.
Build, pemeriksaan tipe, Playwright tiga engine dan axe Chromium dijalankan. Screenshot dan hasil audit lokal tersimpan di .qa. Pengujian otomatis tidak mencakup perangkat fisik atau screen reader.
Lanjutan setelah review keluarga mengikuti docs/CONTENT.md. Periksa npm audit untuk dependensi build SVG Astro sebelum menerima aset eksternal. Jangan memaksa downgrade Astro.

## Uji lokal transisi cangkir, 30 Desember 2026

Gulir maju dan balik dari meja kopi menuju teras diuji di tengah dan di ujung transisi. Kontrol suara angin bersifat opsional. Usapan pada foto hidangan versi Inggris memindahkan pilihan dari Pisang Goreng Gula Aren ke Tempe Mendoan di Chromium. Pemilihan lewat tombol dan pemulihan fokus setelah dialog masuk ke alur rekaman. Foto penutup malam sudah diperiksa pada posisi gulir paling bawah.

Pemeriksaan navbar Firefox sempat gagal setelah rotasi saat panel terbuka. Saat panel ditutup, posisi acuan kini mengikuti posisi yang dipulihkan. Uji perangkat fisik tetap diperlukan untuk menilai kelancaran gulir dan pengaruh bilah alamat dinamis.

Lint, pemeriksaan tipe, build sembilan halaman, npm test, test:motion dan test:inside lulus. Uji gulir vertikal memeriksa pilihan yang tetap aktif saat kontrol tersembunyi lalu terlihat kembali di atas. Kedua rekaman perjalanan diputar pada 1× dan diperiksa lewat sampel frame. Berkas lokal .qa/likawa-film-390.webm berdurasi 38,04 detik dan .qa/likawa-film-1440.webm berdurasi 34,48 detik.

## Beranda pegunungan dan pengujian 30 Desember 2026

Pengunjung memilih sendiri pemandangan dari meja kopi, teras atau senja. Foto pertama menggunakan komposisi berbeda untuk layar tegak dan mendatar. Alamat ditampilkan di Kunjungi. Foto teras dan kopi tetap berupa ilustrasi privat yang perlu diganti sebelum publikasi.

Lint, pemeriksaan tipe, build sembilan halaman, npm test, test:motion dan test:inside lulus secara lokal. Uji sentuh Chromium memeriksa usapan mendatar dua arah dan gulir vertikal. Alur Cerita, Kunjungi, pertanyaan umum, Back dan Beranda lulus pada lebar 390 dan 1440 piksel. Firefox mencatat peringatan untuk animasi yang mengikuti gulir. Pengujian di perangkat fisik dan dengan pembaca layar masih terbuka.

Rekaman sebelumnya dari tests/journey.mjs telah diputar pada kecepatan 1× dan ditinjau melalui rangkaian frame. Durasi .qa/journey-390.webm adalah 31,8 detik dan .qa/journey-1440.webm adalah 27,52 detik. Catatan di bawah ini merupakan riwayat pengujian versi terdahulu.

## Perbaikan navbar seluler 29 Desember 2026

Setelah menggulir Beranda, WebKit membatasi panel navigasi menjadi 112 px pada layar 390 × 844 karena efek blur pada header. Panel sekarang mengikuti tinggi layar dinamis di bawah header. Blur hanya berlaku saat panel tertutup. Tombol berubah menjadi tanda silang, fokus keyboard tetap terlihat dan sentuhan tidak menahan navbar saat gulir turun. Membuka lalu menutup menu pada lebar awal memulihkan posisi gulir, termasuk setelah rotasi bolak-balik.

Lint, pemeriksaan tipe, build sembilan halaman, npm test dan npm run test:motion lulus. Tes sentuh ID/EN di Chromium, WebKit dan Firefox memeriksa area ketuk semua tautan pada 390 × 844, 844 × 390 dan 320 × 568, lalu memilih Kunjungi atau Visit setelah menggulir. Bukti WebKit di .qa/old-webkit-scrolled.jpg, .qa/navbar-390.jpg dan .qa/navbar-390.webm. Pengujian menggunakan emulasi. Peringatan Firefox untuk gerak terkait gulir tetap ada.

## Penyelarasan gerak 29 Desember 2026

Layout, urutan navigasi dan isi ID/EN dipertahankan. Logo pembuka memakai aset navbar yang sama. Ukuran akhir yang terukur 40 px pada layar 390 px dan 48 px pada 1440 px. Piring dan galeri berhenti lebih awal. Dialog 4:5 kembali ke pemicunya dengan fokus dan posisi gulir semula. Perubahan kategori, pilihan bahasa dan tombol Kembali memakai riwayat browser. Foto pertama di Menu mengikuti kategori dalam URL.

Dengan preview aktif di 127.0.0.1 port 4321, jalankan `node tests/journey.mjs` untuk membuat ulang rekaman Chromium. Alur mencakup Beranda, detail hidangan, cerita, galeri, penutup, navigasi ke Menu, Camilan, EN dan kembali sampai Beranda. Rekaman akhir diputar pada kecepatan 1× dan ditinjau melalui rangkaian frame di .qa. Berkas .qa/journey-390.webm berdurasi 26,72 detik dan .qa/journey-1440.webm berdurasi 22,76 detik. Pengujian tambahan Cerita, Kunjungi, Back dan pergantian foto hero lulus di kedua ukuran.

Lint, pemeriksaan tipe, build sembilan halaman, pengujian alur, npm test dan test:motion lulus. Chromium, Firefox dan WebKit lulus uji regresi. Axe di Chromium tidak menemukan pelanggaran pada skenario yang diuji. Firefox tetap melaporkan peringatan efek terkait gulir. Simulasi sentuh belum mencakup ponsel fisik.

## Revisi UX & motion scroll-linked 29 Desember 2026

Menindaklanjuti 13 poin revisi pengguna (1.b navbar `[≡] [ID/EN]` kiri · logo kanan, alamat hanya di band jadwal & footer, rasio seragam `4/5`, galeri mobile parallax 2 kolom, tanpa label preview terlihat, tanpa penomoran/titik/ikon perbesar):

- Navbar (`Site.astro`, `experience.css`, `motion.ts`) beralih ke `fixed` *smart-hide* (sembunyi saat scroll turun, muncul segera saat scroll naik dengan `syncHeader` sinkron di listener pasif, latar blur gelap transparan setelah lepas dari atas hero). Tombol `View menu` dan penomoran di drawer dihapus.
- Seluruh label terlihat `"Pratinjau privat · Foto ilustrasi"` / `"Private preview · Illustrative images"` dihapus atas permintaan pengguna; `<meta name="robots" content="noindex,nofollow,noarchive">` tetap dipertahankan untuk prototype lokal.
- Hero (`Home.astro`, `interactions.ts`): tanpa subteks lokasi, tanpa tombol geser kiri/kanan (ganti auto-crossfade 5,5 detik + Ken Burns lembut yang jeda saat tab tersembunyi & hormati `prefers-reduced-motion`), tanpa titik dekoratif, dengan indikator garis vertikal animasi (`GULIR` / `SCROLL`).
- Alamat `Sandan, Baturiti, Bali` dipindah ke kartu jadwal double-rule di band prologue dan footer. Tanda tangan `LIKAWA` footer diperkecil jadi garis tipis + huruf renggang tenang.
- Seluruh thumbnail galeri dan bingkai dialog `#photo-view` / `#tasting` dikunci pada rasio seragam `4 / 5` (`object-fit: cover`), tanpa ikon perbesar.
- Motion diperkaya dengan `scrub` berkelanjutan (3-lapisan parallax hero, ridge bars mengikuti scroll, *ink reveal* kata demi kata, rotasi piring menu, ranting kopi tergambar sesuai scroll, *inner parallax* foto cerita, drift kolom berlawanan di galeri mobile, kartu miring melurus di desktop, dan transisi halaman tirai bukit yang lebih pelan `0.78s`/`0.94s`).
- Lulus `npm run lint`, `npm run check` (17 file, 0 error/warning/hint), `npm run build` (9 halaman statis), `npm test` (Chromium, Firefox, WebKit; cek ketiadaan teks preview, tombol manual, ikon zoom, penomoran, kesamaan ukuran `4/5` di lightbox, nol overflow 320–1920px, nol pelanggaran Axe WCAG 2.2 AA pada 390/1440px), dan `npm run test:motion` (termasuk tes smart-hide navbar saat scroll turun/naik).
- Screenshot `.qa/0-390.jpg`, `.qa/0-1440.jpg`, `.qa/1-390.jpg`, `.qa/rev-320-hero.jpg`, `.qa/rev-390-lightbox-0.jpg`, `.qa/rev-390-lightbox-1.jpg`, dan `.qa/rev-390-scrolled-header.jpg` ditinjau langsung.
- Kendala aktual: Firefox mencatat peringatan umum untuk efek scroll-linked (bukan error tes). Halaman dalam belum diselaraskan penuh ke ritme band beranda. Belum diuji pada perangkat fisik HP, screen reader, atau sesi uji pengguna.

## Redesign beranda vertikal mobile-first (referensi Sondaven) 29 Desember 2026

Menggabungkan arah yang tertunda sebelumnya (format Prettier 8 file dan pengecekan ulang) dengan redesign beranda *mobile-first* bergaya struktur `sondaven.com` sambil mempertahankan identitas Likawa (hijau tua `#101910`, hutan `#1a291e`, gading `#fbf6e7`, emas `#f5cf89`, `Cormorant Garamond`, `DM Sans`, `Italianno`). Tanpa perubahan rute, klaim bisnis, atau status publikasi.

- Menambahkan komponen `src/components/RidgeBars.astro` untuk transisi garis vertikal kontur bukit antar band gelap ↔ gading dan siluet garis vertikal pada pembuka (`Curtain.astro`).
- Beranda (`Home.astro`, `experience.css`, `motion.ts`) beralih dari stage sticky 4-layar ke alur band vertikal: Hero (`LIKAWA Farm Cafe` tanpa tumpang tindih huruf `K` dan skrip, tombol lingkaran `MENU`, lencana lokasi tegas) → Prologue & jadwal akhir pekan → `Teman ngopi` (frame piring tampil di mobile & desktop) → `Kopi di Sandan` (ilustrasi ranting kopi berwarna perunggu di atas gading + foto bingkai ganda) → Galeri `Dari sore` / `sampai malam` (grid 2 kolom lega dengan caption di bawah foto pada mobile, kartu miring berjarak rapi di desktop) → Panel penutup & footer 3 zona dengan strip bawah emas `#f5cf89`.
- Header mobile (`<= 767px`) dirapikan menjadi satu baris tanpa tabrakan di `320px` dan `390px` dengan `ID / EN` tetap langsung dapat diakses dan area sentuh ≥ 44px.
- Lulus `npm run lint` (semua file sesuai Prettier), `npm run check` (17 file, 0 error/warning/hint), `npm run build` (9 halaman statis), `npm test` (Chromium, Firefox, WebKit; nol overflow 320–1920px; nol temuan Axe WCAG 2.2 AA pada 390/1440px), dan `npm run test:motion` (Chromium 1366/390, WebKit 390, Firefox 390).
- Screenshot `.qa/0-390.jpg`, `.qa/0-1440.jpg`, `.qa/1-390.jpg`, `.qa/4-390.jpg`, `.qa/home-320-hero.jpg`, `.qa/menu-en-320.jpg`, `.qa/intro-390.jpg`, dan `.qa/footer-motion-390.jpg` ditinjau langsung; caption galeri desktop, kontras ranting kopi, dan baris ikon Instagram footer sudah diperbaiki dan diverifikasi ulang.
- Kendala aktual: Firefox tetap mencatat satu peringatan kinerja umum untuk efek scroll-linked parallax di hero/footer (bukan error tes). Halaman dalam (`Menu`, `Cerita Kami`, `Kunjungi`) belum dirombak penuh mengikuti ritme band beranda. Pengujian perangkat fisik, pembaca layar, dan uji bersama pengguna belum dilakukan.

## Redesign motion 29 Desember 2026

Versi aktif memakai GSAP, ScrollTrigger, SVG dan animasi browser. Dokumentasi keputusan di PROJECT.md. Pembuka muncul sekali per sesi beranda dan bisa diulang dari footer. Foto menu memakai ilustrasi berlabel. Tanpa perubahan rute atau status publikasi.

- Lulus npm run lint, check, build, test dan test:motion. Chromium, Firefox dan WebKit dengan reduced motion serta alur gerak aktif. Tes memeriksa semua dialog produk, menu mobile, kategori, galeri, perpindahan bahasa, Back, replay dan Escape. Firefox mengeluarkan peringatan kinerja untuk efek terkait scroll, dicatat dalam tes. Perlu pengujian panning pada HP fisik. Belum diuji bersama pengguna atau dengan screen reader.
- Chromium merekam .qa/likawa-1366.webm dan .qa/likawa-390.webm. Sampel 25 frame per rekaman diperiksa, termasuk pembuka dan interaksi. Pemeriksaan sampel kontras keempat foto hero di 320, 390, 660, 768 dan 1280 px bersih pada tampilan diam.
- RYUX scan 8 halaman ID/EN sebelum sentuhan akhir perpindahan logo dan kontras angka, 320/390/1280, nol kegagalan. Peringatan gading untuk kertas jurnal dipertahankan. Teks deskripsi galeri bahasa Inggris boleh membungkus dua baris agar subjek terbaca lengkap. Hasil tersimpan di .qa/review*.txt dan .qa/redesign*.png. Audit npm masih melaporkan lima temuan di rantai alat build. Jangan gunakan laporan Lighthouse lama untuk menyimpulkan performa versi motion.

## Arsip tinjauan desain sebelum motion

RYUX Build dan anti-slop (inti, UI, layout mobile, copywriting, human). Brief, docs/PROJECT.md dan docs/CONTENT.md sebagai acuan. Komponen, rute, data dan bahasa tetap. Fokus pada akses menu dan jadwal, ritme editorial, bahasa percakapan, kontrol galeri dan ilustrasi garis. Tidak ada DESIGN.md.

- Produk, alur dan isi sesuai lingkup preview. Harga, jam lain, foto resmi dan hak pakai menunggu pemilik. Informasi sementara dan ilustrasi tetap diberi konteks.
- UI dan sistem desain diperiksa dari render. Aksen huruf miring pada hero (RX-UI-10) dan warna gading halaman dalam (RX-UI-26) dipertahankan sesuai alasan di PROJECT.md. RYUX scan untuk sembilan URL, 320/390/1280 px, nol kegagalan dan satu peringatan gaya per URL. Bukti di .qa/scan0–8.txt dan .qa/after0–8.png.
- Aksesibilitas dan responsivitas diperiksa dengan axe Chromium di 390/1440, Playwright di 320–1920 dan keyboard. Empat foto hero diuji dengan sampel piksel pada 320/390/660/768/1280. Simulasi zoom CSS 200% di 1280 tanpa scroll horizontal. Belum menguji pembaca layar dan perangkat fisik.
- Status teruji mencakup menu mobile dibuka dan ditutup, semua slide, dialog dan pengembalian fokus, pergantian bahasa saat kategori dipilih, kedua FAQ dibuka, dan URL salah. npm run lint, npm run check, npm run build dan npm test lulus. Laporan Lighthouse lama tidak mengukur revisi ini.
- Belum diuji bersama pengguna. Usulan untuk sesi keluarga selanjutnya: minta peserta mencari satu camilan, mengganti bahasa tanpa kehilangan kategori, lalu mencari cara mengecek jam Minggu. Catat bagian yang membuat mereka ragu.
