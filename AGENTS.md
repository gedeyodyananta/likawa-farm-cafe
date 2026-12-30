# Likawa Farm Cafe

Baca docs/STATUS.md untuk mulai, lalu hanya dokumen dan kode yang relevan. Diskusi dan laporan dalam bahasa Indonesia.
Scope disetujui untuk prototype lokal. Jangan commit, push, memublikasikan, memasang layanan luar, atau menghubungi pemilik tanpa persetujuan. Pertahankan noindex dan binding loopback.
Baca docs/PROJECT.md saat mengubah arsitektur atau desain. Baca docs/CONTENT.md untuk data dan aset. Jangan reka detail bisnis.
Gunakan Node 24 dan npm ci pada checkout baru. npm run dev untuk pengembangan.
Periksa npm run lint (format), npm run check dan npm run build. Jalankan npm run preview -- --host 127.0.0.1 pada port 4321 lalu npm test di terminal lain. Jika diperlukan, npx playwright install chromium firefox webkit.
Tinjau screenshot .qa dan uji interaksi di kedua bahasa. Perbarui STATUS dengan hasil dan kendala aktual.
Untuk perubahan gerak jalankan npm run test:motion. Di PowerShell, tetapkan $env:RECORD='1' untuk merekam pengujian Chromium ke .qa/likawa-1366.webm dan .qa/likawa-390.webm. Rekaman lama dengan nama itu akan terganti.
