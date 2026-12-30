# Likawa Farm Cafe

Prototipe privat situs kafe dalam bahasa Indonesia dan Inggris. Beranda memperlihatkan suasana ngopi menghadap pegunungan. Pengunjung bisa berganti pemandangan, melihat menu, membaca cerita kopi, dan mencari informasi kunjungan.

## Status

Materi ini masih untuk peninjauan keluarga. Foto merupakan ilustrasi, logo masih sementara, dan informasi usaha perlu dikonfirmasi sebelum publikasi. Rincian ada di [catatan konten](docs/CONTENT.md).

## Menjalankan situs

Gunakan Node.js 24 dan npm dari direktori utama proyek.

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

Buka [beranda Indonesia](http://127.0.0.1:4321/) atau [beranda Inggris](http://127.0.0.1:4321/en/). Konfigurasi proyek menggunakan Astro statis, TypeScript, CSS dan GSAP. Tidak diperlukan akun layanan eksternal untuk menjalankan situs.

## Isi dan desain

- [Keputusan desain dan arsitektur](docs/PROJECT.md)
- [Sumber konten dan daftar konfirmasi](docs/CONTENT.md)
- [Status verifikasi dan catatan revisi](docs/STATUS.md)

Repo ini tidak menayangkan situs. Pertahankan akses privat dan gunakan pratinjau lokal sampai publikasi disetujui.

## Verifikasi

Setelah `npm ci`, pasang browser Playwright sekali. Hentikan server pengembangan di port 4321 sebelum menjalankan pratinjau hasil build.

```sh
npx playwright install chromium firefox webkit
npm run lint
npm run check
npm run build
npm run preview -- --host 127.0.0.1 --port 4321
```

Biarkan pratinjau berjalan. Di terminal kedua, jalankan pemeriksaan berikut dari direktori proyek.

| Perintah | Cakupan |
| --- | --- |
| `npm test` | Rute ID dan EN, halaman 404, ukuran layar, aksesibilitas, dan preferensi pengurangan gerak |
| `npm run test:motion` | Pembuka, navigasi setelah menggulir, rotasi layar, dialog, dan pemulihan fokus |
| `npm run test:inside` | Cerita, Kunjungi, pertanyaan umum, riwayat browser, dan usapan untuk berganti pemandangan |
| `node tests/journey.mjs` | Rekaman alur kunjungan Chromium pada lebar 390 dan 1440 piksel |

Tangkapan layar dan rekaman tersimpan di `.qa/` dan diabaikan oleh Git. Menjalankan tes rekaman lagi mengganti berkas dengan nama yang sama.
