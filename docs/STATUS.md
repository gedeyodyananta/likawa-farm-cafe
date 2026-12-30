# Status

M1–M8 prototype privat. Empat rute berpasangan ID/EN serta 404. Jalankan lewat localhost. Belum ada persetujuan publikasi.
Build, pemeriksaan tipe, Playwright tiga engine dan axe Chromium dijalankan. Screenshot dan hasil audit lokal tersimpan di .qa. Pengujian otomatis tidak mencakup perangkat fisik atau screen reader.
Lanjutan setelah review keluarga mengikuti docs/CONTENT.md. Periksa npm audit untuk dependensi build SVG Astro sebelum menerima aset eksternal. Jangan memaksa downgrade Astro.

## Beranda pegunungan dan pengujian 30 Desember 2026

Pengunjung memilih sendiri pemandangan dari meja kopi, teras atau senja. Foto pertama menggunakan komposisi berbeda untuk layar tegak dan mendatar. Alamat ditampilkan di Kunjungi. Foto teras dan kopi tetap berupa ilustrasi privat yang perlu diganti sebelum publikasi.

Lint, pemeriksaan tipe, build sembilan halaman, npm test, test:motion dan test:inside lulus secara lokal. Uji sentuh Chromium memeriksa usapan mendatar dua arah dan gulir vertikal. Alur Cerita, Kunjungi, pertanyaan umum, Back dan Beranda lulus pada lebar 390 dan 1440 piksel. Firefox mencatat peringatan untuk animasi yang mengikuti gulir. Pengujian di perangkat fisik dan dengan pembaca layar masih terbuka.

Rekaman terbaru dari tests/journey.mjs telah diputar pada kecepatan 1× dan ditinjau melalui rangkaian frame. Durasi .qa/journey-390.webm adalah 31,8 detik dan .qa/journey-1440.webm adalah 27,52 detik. Catatan di bawah ini merupakan riwayat pengujian versi terdahulu.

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
