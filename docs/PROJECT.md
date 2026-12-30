# Keputusan proyek

Prototype statis, mobile-first dengan Astro, TypeScript strict dan CSS native. Tidak ada backend, analytics, CMS atau integrasi berbayar. Proses editorial pemilik belum ditetapkan.
Struktur ID dan EN ada di src/data/site.ts bersama kategori menu, caption dan data bisnis. Satu rute statis untuk semua pasangan bahasa, halaman 404 bersama. Site.astro memegang shell dan pembuka, Home.astro beranda, Details.astro isi halaman dalam. Interaksi menggunakan API browser dan dialog native.
Highland Retreat × Field Journal. Utamakan suasana ngopi sambil melihat pegunungan. Tampilkan alamat di halaman Kunjungi. Beranda mengarahkan ke menu dan kunjungan. Galeri manual terintegrasi. Tipografi Cormorant Garamond dan DM Sans lokal. Palet gading, emas, hijau tua, foto sinematik. Hindari klaim farm-to-cup tanpa verifikasi.
Tujuan performa mobile awal 1 MB, LCP 2,5 detik, CLS 0,1. Target WCAG 2.2 AA memerlukan juga pemeriksaan manual.

## Arah revisi

ENERGY 3 / RHYTHM 3 / MOTION 3. Untuk pengunjung dari Instagram, menu dan jadwal Sabtu harus cepat ditemukan. Pertahankan kalimat khas bio. Italianno berwarna emas membawa aksen tulisan tangan pada poster ke tulisan Farm Cafe. Cormorant Garamond untuk judul dan DM Sans untuk rincian. Gading hangat mengikuti halaman jurnal, tinta gelap dan emas mengikuti identitas dari profil. Huruf renggang untuk masthead dan penanda tempat. Lapisan gelap khusus teks di atas foto. Panah digunakan untuk navigasi dan tautan keluar.

Motif garis emas tipis seperti etsa. Ranting kopi di bagian cerita dan kontur gunung di penutup menghubungkan kopi dengan lanskap. Ilustrasi ini tidak menggambarkan peta lokasi. Ritme dari foto terbuka ke halaman menu, cerita kebun lalu senja.

GSAP dan ScrollTrigger lokal di src/motion.ts, src/interactions.ts dan src/dialogs.ts. Pembuka menggambar simbol gunung sekali per sesi dengan siluet garis vertikal dan mengantar logo ke navigasi. Tombol lewati, Escape, scroll dan putar ulang ada di beranda. Perpindahan rute memakai tirai tiga lapisan punggung bukit dengan easing lembut (`0.47s` keluar, `0.64s` masuk). Foto pembuka dipilih sesuai orientasi. Pengunjung dapat memilih pemandangan meja kopi, teras atau senja dengan tombol, panah kiri dan kanan, atau usapan horizontal. Tanpa pergantian otomatis. Foto teras melebar saat digulir dan berlanjut ke hidangan, cerita kopi, galeri 4:5, lalu penutup berupa pegunungan saat senja. Jadwal akhir pekan tersedia di footer dan halaman Kunjungi. Navbar `fixed` smart-hide (`[≡] [ID/EN]` kiri, logo kanan). Gerak scroll memakai `scrub` berkelanjutan (parallax berlapis, *ink reveal* kata demi kata, rotasi piring, gambar ranting kopi, drift galeri mobile & desktop) tanpa *scroll hijacking*. Reduced motion melewati pembuka dan animasi. Hover/fokus memilih ilustrasi, sentuhan/klik membukanya. Label terlihat preview disembunyikan atas permintaan pengguna sambil mempertahankan `noindex`. Pengelolaan konten tetap lokal.

Logo pembuka dan navigasi memakai public/mark.svg. Logo berpindah sesuai ukuran aktual di navbar. Piring berhenti berputar sebelum masuk ke tengah layar. Gerak galeri berhenti saat pengunjung mulai mengamati foto. Bingkai foto dialog bergerak dari thumbnail dan kembali ke pemicunya. Posisi dan fokus dipulihkan saat dialog ditutup. Gulir halus hanya dipakai untuk tautan dalam halaman. Saat berpindah bahasa, kategori ditentukan oleh fragmen URL dan foto awal mengikuti kategori tersebut.

Temuan awal di 320, 390 dan 1280 px:
- Tinggi. Jam dan daftar produk tenggelam setelah pembuka panjang. Dahulukan informasi di kedua halaman.
- Tinggi. Fokus biru 2,96:1 pada gading, beberapa area sentuh sempit. Gunakan fokus dua warna dan target 44 px.
- Sedang. Teks kecil 7–11 px dan terlalu banyak ukuran berdekatan. Rapikan skala.
- Sedang. Judul miring, subjudul dan tata letak berulang. Beri tiap halaman komposisi sesuai isi, kurangi pengulangan ajakan dan narasi yang tidak menjawab pertanyaan.
