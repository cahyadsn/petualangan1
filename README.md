# Kanjeng Kyai Joko Piturun

![Ilustrasi Keraton Karta malam hari](img/backdrop.jpg)

Cerita pilih sendiri petualanganmu (choose your own adventure) dalam bahasa Indonesia.
Latar: Kutha Karta, Mataram Islam, tahun 1643. Keris pusaka pewaris takhta hilang, dan kamu harus menemukannya.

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
- **`css/style.css`** — satu berkas gaya. Titik ganti tata letak ada di 900 px dan 480 px.
- **`js/story.js`** — isi cerita. Setiap node punya teks, pilihan, dan kadang syarat petunjuk atau tambahan Wibawa. Node akhir memakai `ending`.
- **`js/app.js`** — mesin. Menyimpan kemajuan di `localStorage` (`jkp_save_v1`) dan akhiran yang sudah dibuka (`jkp_endings_v1`).

### Field node akhiran

- **`ending`** — jenis akhiran: `baik`, `campuran`, atau `buruk`.
- **`textByWibawa`** — kalimat tambahan bila Wibawa mencapai batas `min`.
- **`endingHint`** — petunjuk samar yang tampil di koleksi akhiran selama akhiran itu belum ditemukan. Contoh: "Cari bukti biru di pendopo Pangeran Arya, lalu sebut namanya di paseban." Petunjuk ini tidak terlihat setelah akhiran terbuka.

## Memeriksa graf cerita

Setelah menyunting `js/story.js`, jalankan:

```bash
node tools/check-story.js
```

Skrip ini memeriksa enam hal:

1. Node awal (`STORY.start`) ada.
2. Semua node bisa dicapai dari node awal.
3. Setiap target pilihan (`to`) menunjuk node yang ada.
4. Setiap id petunjuk di `clue`, `require`, dan `hideIf` ada di dalam `CLUES`.
5. Setiap pilihan yang punya `require`, `minWibawa`, atau `maxWibawa` bisa benar-benar terbuka: ada jalan dari node awal ke node itu yang mengumpulkan semua petunjuk yang disyaratkan dan Wibawa yang masuk rentang syaratnya (batas Wibawa 5, sama dengan `MAX_WIBAWA` di `js/app.js`).
6. Tidak ada petunjuk yang menganggur: setiap id di `CLUES` diberikan oleh suatu pilihan.

Skrip juga melaporkan node akhiran yang masih punya pilihan, node biasa yang tidak punya pilihan, dan pilihan tanpa `to` atau `action`. Field `minWibawa` pada pilihan, `maxWibawa` pada pilihan, dan `textByWibawa` pada node akhiran diperiksa juga. `minWibawa` harus bilangan bulat minimal 1, seperti `min` di `textByWibawa`. `maxWibawa` harus bilangan bulat 0 sampai 4, karena Wibawa paling tinggi 5. Setiap teks di `textByWibawa` harus kalimat yang tidak kosong.

Petunjuk yang diberikan tetapi tidak dipakai di `require` atau `hideIf` mana pun ditampilkan sebagai peringatan. Peringatan tidak mengubah kode keluar. Bila ada masalah, setiap baris masalah dicetak dan skrip keluar dengan kode 1.

Untuk mengubah cerita, cukup sunting `js/story.js`. Untuk mengubah tampilan, sunting `css/style.css`.

## Changelog

### 2026-12-21 — Cerita Sela & 5 Akhiran Baru (`f10dd78`)
- Menambahkan 4 halaman cerita sela yang bercabang dari `m4` (`sela_masjid`, `sela_pasar`, `sela_empu`, `sela_benteng`).
- Menambahkan 5 akhiran baru (`e_ulama`, `e_empu`, `e_opak`, `e_kurir`, `e_babad`) sehingga total menjadi 49 node dan 16 akhiran.
- Menjaga tiap halaman cerita baru tetap 3 paragraf (785–968 karakter) sesuai latar sejarah Mataram Islam tahun 1643.

### 2026-12-21 — Perbaikan Bug, Modal Sejarah & Ilustrasi Latar (`f1ab605`)
- Memperbaiki kompatibilitas `globalThis`, `return` prematur pada validasi `textByWibawa`, dan dukungan `BigInt` pada bitmask petunjuk di `tools/check-story.js`.
- Menambahkan dukungan array pada `hideIf` di `js/app.js`.
- Menambahkan tombol dan modal **Fakta & Istilah** (`index.html`, `js/app.js`, `css/style.css`) yang memuat fakta sejarah Kutha Karta 1643, daftar istilah cerita, dan tautan referensi.
- Menambahkan gambar ilustrasi latar belakang (`img/backdrop.jpg`) pada `.backdrop` di `css/style.css` dan menampilkannya di `README.md`.

### 2026-12-21 — Rilis Awal (`f08199f`)
- Inisialisasi repositori dengan 40 node cerita, 11 akhiran, 13 petunjuk, dan pemeriksa graf `tools/check-story.js`.
