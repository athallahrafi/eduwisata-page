# Eduwisata Belik Ayu — Landing Page (`eduwisata-page`)

Aplikasi landing page publik untuk **Eduwisata Belik Ayu** berbasis **React 19**, **Vite 8**, **React Router**, **Bootstrap 5**, **Leaflet**, dan **DOMPurify**.

## Halaman Publik

- `/` — Beranda (carousel, produk unggulan, artikel terbaru, testimoni)
- `/produk` & `/produk/:slug` — Katalog & detail produk (filter kategori Anggrek & Madu Lanceng)
- `/artikel` & `/artikel/:slug` — Daftar & detail artikel (HTML disanitasi dengan `DOMPurify`)
- `/tentang` — Profil Eduwisata & galeri Instagram
- `/kemitraan` — Program kerja sama & daftar mitra aktif
- `/alamat` — Peta lokasi interaktif (Leaflet + OpenStreetMap) dan tombol rute Google Maps

## Tech Stack

- **Frontend:** React 19, Vite 8, React Router DOM 7
- **UI & Sanitasi:** Bootstrap 5, React-Bootstrap, DOMPurify
- **Peta:** Leaflet + OpenStreetMap tile raster (`https://tile.openstreetmap.org/{z}/{x}/{y}.png`)
- **Backend API:** `eduwisata-backend` (Express + Prisma + PostgreSQL/Supabase)

## Variabel Environment

Salin `.env.example` menjadi `.env`:

| Variabel | Wajib | Default Lokal | Nilai Produksi (Vercel) | Keterangan |
| :--- | :---: | :--- | :--- | :--- |
| `VITE_API_BASE_URL` | Ya | `http://localhost:5000/api/v1` | `https://eduwisata-belik-ayu-api.onrender.com/api/v1` | URL dasar REST API (wajib diakhiri `/api/v1`). |
| `VITE_API_PROXY_TARGET` | Opsional (dev) | `http://localhost:5000` | *(tidak perlu di Vercel)* | Target proxy Vite `server.proxy` & `preview.proxy` untuk path `/api`. |

> **Catatan keamanan:** Semua variabel `VITE_*` ikut di-embed ke bundle JavaScript publik di browser. Jangan pernah menaruh secret backend, JWT, atau kredensial database di `.env` frontend.

## Menjalankan Secara Lokal

1. Pastikan `eduwisata-backend` sudah berjalan di `http://localhost:5000`.
2. Siapkan environment dan instal dependensi:
   ```bash
   cd eduwisata-page
   cp .env.example .env
   npm install
   ```
3. Jalankan server development:
   ```bash
   npm run dev
   ```
4. Buka `http://localhost:5173`.
5. Perintah pemeriksaan lain:
   ```bash
   npm run lint
   npm run build
   npm run preview
   ```

## Fitur Peta & Integrasi Instagram

- **Peta & Geolocation (`/alamat`):** Data lokasi disajikan dari `GET /api/stores`. Fitur *"Lokasi wisata terdekat"* menggunakan `navigator.geolocation` yang hanya aktif pada **HTTPS** atau `localhost`.
- **Galeri Instagram (`/tentang`):** Mengambil maksimal 5 postingan dari `GET /api/instagram/posts?limit=5` (dengan fallback data contoh bila OAuth belum terhubung). Pengaturan profil, tautan OAuth, dan token Instagram dikelola langsung oleh **ADMIN** melalui menu **Instagram** di `eduwisata-dashboard` (endpoint `/api/v1/instagram/*` yang terproteksi JWT).

## Deploy ke Vercel & Koneksi ke Backend Render

- **URL Produksi Landing Page:** `https://eduwisata-page.vercel.app`
- **URL Produksi Backend API:** `https://eduwisata-belik-ayu-api.onrender.com`

1. **Konfigurasi di Vercel (`eduwisata-page`):**
   - Root Directory: `eduwisata-page` (preset **Vite**, build `npm run build`, output `dist`).
   - File [`vercel.json`](./vercel.json) menyediakan fallback SPA rewrite (`/(.*) -> /index.html`) dan header keamanan (termasuk `CSP-Report-Only`).
   - Set Environment Variable di Vercel:
     ```env
     VITE_API_BASE_URL=https://eduwisata-belik-ayu-api.onrender.com/api/v1
     ```
   - Lakukan **Redeploy** setiap kali mengubah `VITE_API_BASE_URL` karena Vite menanam nilainya saat build.
2. **Konfigurasi CORS di Backend Render (`eduwisata-backend`):**
   - Pastikan `CORS_ORIGINS` di Render mencantumkan origin produksi tanpa trailing slash `/`:
     ```env
     CORS_ORIGINS=https://eduwisata-dashboard.vercel.app,https://eduwisata-page.vercel.app
     ```
3. **Catatan Render Free Tier:** Service gratis tertidur setelah ±15 menit tanpa trafik; permintaan pertama setelah idle dapat memakan waktu ±30–60 detik (cold start).
