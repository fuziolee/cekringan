# Cekringan ronde 5 lokal (versi awal lengkap, pengujian lokal)

Buka `index.html` langsung di browser, atau jalankan server lokal dari folder ini:

```sh
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000/`.

Rute: `#/`, `#/masuk`, `#/daftar`, `#/streamer`, `#/profil` (pengaturan profil:
nama, nama halaman, foto, QRIS, batas putar otomatis, antrean, langganan),
`#/pengaturan-overlay` (pengaturan overlay live stream: link overlay OBS,
link Kontrol Live dock, Teks beserta atur nominal dan kata terlarang, Video
beserta atur nominal, Song Share, Milestone, Subathon, tes overlay),
`#/gift/<id>` (link gift khusus), `#/overlay` (overlay OBS Browser Source,
latar transparan), `#/kontrol` (Kontrol Live PC/HP/dock OBS),
`#/overlay-contoh`, `#/kontrol-contoh`, `#/pendukung-contoh`, dan `#/admin-contoh` (data contoh untuk pengujian), `#/pendukung` (riwayat pendukung), `#/admin` (admin promo),
`#/gift/contoh` dan `#/gift/contoh-kode`.

Ronde 2: link gift sekali pakai 5 menit, angka unik 1-999, QRIS dinamis dari
QRIS statis contoh sintetis (bukan QRIS asli), unggah bukti, pemeriksaan teks
hasil OCR manual, kode unik media 8 huruf angka sekali pakai 24 jam.

Ronde 3: overlay latar transparan untuk OBS Browser Source, antrean utama
teks/video urutan bayar, teks tampil 10 detik atau sampai TTS selesai +2 detik
(minimal 10 detik), TTS browser bawaan nyala dan bisa dimatikan di menu Overlay,
minimal TTS Rp2.000, TTS dibacakan sebelum video, video YouTube/TikTok diputar
sesuai durasi gift, gift di atas batas putar otomatis Rp100.000 ditahan dengan
pemberitahuan jumlah/pengirim/pesan sampai streamer menyetujui sesudah
memeriksa uang masuk, Kontrol Live lengkap (pause/play/skip/stop/mute/blur
mata/refresh/jeda antrean, persetujuan gift besar, antrean berikutnya), dan
tombol Tes overlay.

Sinkron antar tab lokal memakai localStorage + peristiwa storage sebagai
pengganti sementara Supabase Realtime. Buka `#/overlay` di satu tab dan
`#/kontrol` di tab/HP lain pada browser yang sama untuk menguji tombol kontrol.
Versi live memakai Supabase Realtime.

Ronde 4: Song Share link saja dengan antrean lagu terpisah urutan bayar,
harga ikut video Rp100/detik bawaan, kartu lagu stay di overlay bisa
dimatikan streamer, daftar lagu berikutnya bawaan maksimal 4 (streamer
mengatur 1-10 atau mematikan), notifikasi gift lagu seperti teks/video,
lagu berhenti sementara saat video diputar lalu lanjut, kontrol lagu
pause/play/skip/kembali/mute/refresh di Kontrol Live. Milestone & Goal:
streamer mengatur judul dan target di menu Overlay, overlay menampilkan bilah
kemajuan dan jumlah terkumpul dari semua gift. Subathon mati sebagai bawaan,
timer mulai 1 jam, aturan bawaan Rp10.000 = tambah 5 menit sebanding,
streamer mengubah aturan dan maksimal tambah waktu (0 = tanpa batas) di
menu Overlay, kalkulator nominal serta Mulai/Pause/Reset/tambah-kurang menit
manual di Kontrol Live, semua jenis gift menambah waktu bila Subathon nyala.

Ronde 5: langganan streamer gratis 14 hari lalu Rp29.000/bulan di
menu Profil, bayar ke QRIS Cekringan contoh nominal unik 1-999 dengan unggah
bukti diperiksa lokal pengujian, habis langsung mati tanpa tenggang dengan
pengingat seminggu sebelumnya. Admin: daftar streamer contoh, promo gratis
berbulan-bulan atau selamanya, dapat dicabut kembali berbayar. Kata
terlarang daftar bawaan + tambahan streamer tanpa AI; nama/pesan diperiksa
sebelum link gift dibuat dan ditolak sebelum penonton membayar, termasuk
huruf besar, huruf berulang, pengganti angka/simbol, spasi/titik di antara
huruf, dan kata gabungan. Riwayat pendukung: gift, pengirim, nominal,
pesan, status. Laporan gift besar uang tidak masuk dari Kontrol Live
memblokir permanen email pemalsu. Gambar bukti cocok langsung dihapus, web
menyimpan nomor referensi dan hasil pemeriksaan; bukti ditolak/dilaporkan
disimpan 30 hari untuk admin lalu dihapus.

PENTING: pemeriksaan bukti di browser hanya pengujian lokal. Di versi live
OCR dan anti-editan wajib berjalan di server, blokir dan langganan wajib di
database server. Akun live, Supabase/GitHub/Render, dan QRIS asli menyusul
saat deploy.

Uji alur:

```sh
node uji-ronde2.js
node uji-ronde3.js
node uji-ronde4.js
node uji-ronde5.js
node uji-nav.js
```

Skema awal ada di `sql/01-skema-awal.sql` dan belum dijalankan ke project live.
Pustaka gambar QR `js/qrcode.js` berlisensi MIT (Kazuhiko Arase).


## Profil, wallet/bank, bahasa, akun, tampilan overlay

- Menu Profil: unggah/ganti/hapus foto profil (pratinjau tampil di Profil dan halaman streamer), nama streamer/halaman, wallet/bank pendukung, QRIS tetap tujuan gift utama, tema Terang/Gelap di Tampilan dan bahasa langsung berubah di semua halaman dan pilihan tersimpan (aksen tetap orange), pilihan bahasa Indonesia/English tersimpan (terjemahan penuh menyusul), ubah email dengan kode verifikasi email baru, ubah kata sandi dengan kata sandi lama. Alur akun masih pengujian lokal; versi live diproses server.
- Menu Overlay: atur tampilan alert (warna aksen, ukuran teks, posisi atas/tengah/bawah, animasi muncul/geser/pudar, suara alert toggle) dengan pratinjau.

## Navigasi penonton dan streamer

- Penonton belum masuk: navigasi hanya Halaman streamer, Masuk, dan Daftar.
  Beranda publik tetap dapat dibuka dari logo Cekringan.
- Streamer sudah masuk: Beranda, Halaman streamer, Kontrol Live, Profil,
  Overlay, Pendukung, Admin bila akun admin, dan Keluar. Masuk dan Daftar
  tidak tampil lagi.
- Pendaftaran streamer ditutup dulu: halaman Daftar tetap menampilkan
  pengenalan, formulir dan tombol Daftar dimatikan dengan keterangan
  pendaftaran belum dibuka. Masuk tetap untuk akun uji.
- Masuk memakai sesi Supabase; Keluar memakai signOut dan mengembalikan
  tampilan penonton. Rute streamer yang
  dibuka sebelum masuk diarahkan ke Masuk.


## Supabase (akun streamer)

- Project Supabase `cekringan` terhubung dari browser dengan anon public key;
  keamanan data dijaga RLS, service role tidak ada di web.
- Masuk memakai Supabase Auth email + kata sandi (`signInWithPassword`),
  Keluar memakai `signOut`, keadaan masuk mengikuti sesi Supabase
  (`getSession` + `onAuthStateChange`).
- Pendaftaran tetap ditutup: halaman Daftar dimatikan dan web tidak membuat
  akun baru. Akun uji dibuat admin di dashboard Supabase.
- Sesudah masuk, profil dibaca dari tabel `streamers` dan pengaturan dari
  `streamer_settings`; bila barisnya belum ada, web membuatnya dengan
  bawaan PRD. Simpan Profil/Teks/Video/Song Share/Subathon menulis kembali
  ke kedua tabel itu.
- Gift, antrean, overlay, dan OCR bukti masih pengujian lokal di browser;
  real-time server dan OCR server menyusul. Skema di
  `sql/01-skema-awal.sql` harus sudah dijalankan di project Supabase.
- Uji mock Supabase: `node uji-supabase.js`.
