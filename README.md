# SIG HIV/AIDS Kabupaten Cilacap

Dashboard satu halaman untuk membaca sebaran kasus HIV/AIDS per kecamatan di Kabupaten Cilacap. Dibangun dengan React, Vite, Tailwind CSS, Leaflet, dan Recharts.

## Status data

Seluruh angka kasus pada proyek ini adalah **simulasi**. Angka tersebut dibuat untuk menguji tampilan, alur informasi, dan interaksi. Jangan memakai angka ini sebagai data resmi atau dasar kebijakan.

Untuk penggunaan nyata:

1. Ganti generator di `src/data/hiv.js` dengan data resmi.
2. Perbarui `DATA_STATUS` dan teks disclaimer di hero, tabel, ekspor CSV, dan footer.
3. Tinjau ulang batas wilayah dan atribusinya.

Batas kecamatan berasal dari `cahyadsn/wilayah_boundaries` (lisensi MIT), berdasarkan Kepmendagri 300.2.2-2430 Tahun 2025, dan diambil melalui ekspor `aaronsanger/idn-geojson`. Peta dasar memakai tile OpenStreetMap. Untuk lalu lintas produksi yang tinggi, gunakan penyedia tile atau server tile sendiri sesuai kebijakan penggunaan OpenStreetMap. Atribusi lengkap ada di footer aplikasi.

## Menjalankan

```bash
npm install
npm run dev
```

Buka alamat yang ditampilkan Vite, biasanya `http://localhost:5173`.

## Build dan pratinjau

```bash
npm run build
npm run preview
```

Hasil build ada di folder `dist`.

## Uji asap

Jalankan `npm run preview` di satu terminal. Setelah server siap di port `4173`, buka terminal lain:

```bash
npm run check
```

Skrip `scripts/check.mjs` memakai Edge atau Chrome yang terpasang (set `BROWSER_PATH` bila lokasinya berbeda), menelusuri kontrol utama, mengecek unduhan CSV, status peta gagal dan muat ulang, lebar 375px dan 320px, preferensi gerak berkurang, serta menjalankan pemindaian axe WCAG A/AA. Tangkapan layar disimpan di folder sementara sistem. Ubah `CHECK_URL` bila pratinjau berjalan di alamat lain.

## Deploy ke Netlify

Proyek sudah menyertakan `netlify.toml`:

- Build command: `npm run build`
- Publish directory: `dist`
- Node version: 22

Hubungkan repositori ke Netlify, atau jalankan deploy manual dari folder `dist`.

## Struktur utama

```text
public/geojson/cilacap-kecamatan.geojson   Batas 24 kecamatan
src/data/districts.js                      Daftar kode dan nama kecamatan
src/data/hiv.js                            Generator data simulasi
src/lib/aggregate.js                       Agregasi per tahun dan kecamatan
src/lib/format.js                          Format angka Indonesia
src/lib/mapScale.js                        Kelas warna peta
src/sections/                              Hero, peta, analisis, data, edukasi
```

## Catatan teknis

- Tanpa login, tanpa backend, tanpa basis data.
- Tahun data dapat diubah dari ringkasan dan bagian peta.
- Peta memuat berkas GeoJSON lokal dan menampilkan status memuat serta gagal.
- Pilihan kecamatan bisa dilakukan dari peta (mouse atau keyboard) dan daftar lima tertinggi. Tabel menyediakan seluruh angka sebagai alternatif tanpa peta.
- Ekspor CSV menyertakan kolom `sumber` bernilai `simulasi`.
