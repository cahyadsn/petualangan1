# Kanjeng Kyai Joko Piturun

Cerita pilih sendiri petualanganmu (choose your own adventure) dalam bahasa Indonesia.
Latar: Kutha Karta, Mataram Islam, tahun 1643. Keris pusaka pewaris takhta hilang, dan kamu harus menemukannya.

![Ilustrasi kraton Mataram di malam hari dengan keris pusaka](assets/ilustrasi-kraton.webp)

Situs statis murni. Tidak perlu build, tidak perlu memasang paket.

## Cara membuka secara lokal

Pilihan 1 — langsung:

1. Unduh atau salin folder proyek ini.
2. Buka `index.html` dengan peramban (klik dua kali).

Pilihan 2 — server lokal (disarankan):

```bash
cd kanjeng-kyai-joko-piturun
python3 -m http.server 3000
```

Lalu buka <http://localhost:3000> di peramban.

Pilihan 3 — dengan Node.js, jika ada:

```bash
npx serve .
```

## Struktur berkas

```
.
├── index.html        Halaman tunggal: layar judul, layar cerita, panel samping, modal akhiran
├── assets/
│   └── ilustrasi-kraton.webp  Ilustrasi latar belakang halaman
├── css/
│   └── style.css     Semua tampilan (warna kraton, tata letak, responsif)
├── js/
│   ├── story.js      Data cerita: daftar petunjuk (CLUES) dan seluruh node STORY
│   └── app.js        Mesin cerita: render node, pilihan, simpan/lanjutkan, koleksi akhiran
├── tools/
│   └── check-story.js  Pemeriksa graf cerita (Node.js)
└── README.md
```

Keterangan singkat:

- **`index.html`** — kerangka halaman. Tidak ada logika cerita di sini, hanya elemen yang diisi oleh `app.js`.
- **`assets/`** — gambar ilustrasi latar belakang halaman.
- **`css/style.css`** — satu berkas gaya. Titik ganti tata letak ada di 900 px dan 480 px.
- **`js/story.js`** — isi cerita. Setiap node punya teks, pilihan, dan kadang syarat petunjuk atau tambahan Wibawa. Node akhir memakai `ending`.
- **`js/app.js`** — mesin. Menyimpan kemajuan di `localStorage` (`jkp_save_v1`), akhiran yang sudah dibuka (`jkp_endings_v1`), dan riwayat langkah (`jkp_trail_v1`).

## Memeriksa graf cerita

Setelah menyunting `js/story.js`, jalankan:

```bash
node tools/check-story.js
```

Skrip ini memeriksa delapan hal:

1. Node awal (`STORY.start`) ada.
2. Semua node bisa dicapai dari node awal.
3. Setiap target pilihan (`to`) menunjuk node yang ada.
4. Setiap id petunjuk di `clue`, `require`, dan `hideIf` ada di dalam `CLUES`.
5. Setiap pilihan yang punya `require`, `minWibawa`, atau `maxWibawa` bisa benar-benar terbuka: ada jalan dari node awal ke node itu yang mengumpulkan semua petunjuk yang disyaratkan dan Wibawa yang masuk rentang syaratnya (batas Wibawa 5, sama dengan `MAX_WIBAWA` di `js/app.js`).
6. Tidak ada petunjuk yang menganggur: setiap id di `CLUES` diberikan oleh suatu pilihan.
7. Setiap node akhiran punya `ending.hint` berisi kalimat yang tidak kosong.
8. Setiap akhiran bisa dicapai dari node awal lewat pilihan yang bisa diambil.

Skrip juga melaporkan node akhiran yang masih punya pilihan, node biasa yang tidak punya pilihan, dan pilihan tanpa `to` atau `action`. Field `minWibawa` pada pilihan, `maxWibawa` pada pilihan, dan `textByWibawa` pada node akhiran diperiksa juga. `minWibawa` harus bilangan bulat minimal 1, seperti `min` di `textByWibawa`. `maxWibawa` harus bilangan bulat 0 sampai 4, karena Wibawa paling tinggi 5. Setiap teks di `textByWibawa` harus kalimat yang tidak kosong.

Skrip juga memeriksa `title` dan setiap paragraf `text` tidak kosong, `ending.kind` hanya `baik`, `buruk`, atau `campuran`, dan dua pilihan di node yang sama tidak berlabel sama bila keduanya bisa tampil bersamaan. Bila jumlah petunjuk 26 atau lebih, skrip memberi peringatan karena pemeriksa syarat memakai bitmask yang aman sampai 31 petunjuk. Lebih dari 31 petunjuk dihitung sebagai masalah.

Petunjuk yang diberikan tetapi tidak dipakai di `require` atau `hideIf` mana pun ditampilkan sebagai peringatan. Peringatan tidak mengubah kode keluar. Bila ada masalah, setiap baris masalah dicetak dan skrip keluar dengan kode 1.

Untuk mengubah cerita, cukup sunting `js/story.js`. Untuk mengubah tampilan, sunting `css/style.css`.

## Changelog

### 26 Desember 2026

- Kalimat pembuka di layar judul kini terdiri dari tiga paragraf yang dibuat untuk memancing rasa penasaran.
- Pilihan yang masih terkunci tetap tampil redup dan tidak bisa diklik, lengkap dengan alasannya: jumlah bukti yang kurang, Wibawa yang kurang, atau Wibawa yang terlalu tinggi.
- Setiap alasan terkunci tidak lagi patah di tengah frasa pada layar sempit; alasan gabungan hanya terpecah di antara alasannya.

### 25 Desember 2026

- Ringkasan perjalanan tampil setelah pemain mencapai akhiran. Isinya daftar bab, pilihan penting, Wibawa, dan bukti, dengan tombol salin ke papan klip.
- Data riwayat langkah disederhanakan dan dipakai bersama oleh modal ringkasan dan teks salinan.

### 23 Desember 2026

- Dari layar akhiran, pemain bisa kembali ke titik cabang mana pun untuk mencoba pilihan lain. Riwayat langkah disimpan di `localStorage`.
- Validasi simpanan lokal dan impor kode disatukan, dan bagian kode yang tidak perlu dihapus.

### 18 Desember 2026

- Kode simpan: pemain bisa menyalin dan menempel kode berisi simpanan cerita serta koleksi akhiran untuk dipakai di peramban lain. Ada konfirmasi sebelum data lama diganti.
