# Eduwisata Belik Ayu — Frontend (`eduwisata-page`)

Aplikasi landing page ReactJS + Vite untuk Eduwisata Belik Ayu, termasuk halaman peta lokasi interaktif di rute `/alamat`.

## Menjalankan Secara Lokal

1. Pastikan backend `eduwisata-backend` berjalan di port `5000` (lihat `vite.config.js` pada bagian `server.proxy` untuk `/api`).
2. Jalankan frontend:
   ```bash
   npm install
   npm run dev
   ```
3. Buka `http://localhost:5173/alamat`.

## Catatan Fitur Peta & Geolocation

- Peta menggunakan **Leaflet** dan tile raster **OpenStreetMap** (`https://tile.openstreetmap.org/{z}/{x}/{y}.png`) tanpa memerlukan API key.
- Fitur **"Lokasi wisata terdekat"** memakai `navigator.geolocation`. Pada peramban modern, Geolocation API hanya dapat berjalan di **HTTPS** atau **`localhost`** (tidak akan aktif di HTTP non-localhost).
- Jika ingin mengganti data contoh lokasi wisata, sunting `eduwisata-backend/src/data/stores.js` atau hubungkan `eduwisata-backend/src/services/store.service.js` ke database.
