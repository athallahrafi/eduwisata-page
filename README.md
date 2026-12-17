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

## Integrasi Instagram API Otomatis (Maks 5 Postingan)

Halaman `/tentang` menampilkan grid Instagram 5 kolom dari `/api/instagram/posts?limit=5` menggunakan **Instagram API with Instagram Login** (`graph.instagram.com/v25.0`), dengan fallback data contoh lokal bila akun belum dihubungkan.

### Langkah Menghubungkan Akun Instagram Business/Creator

1. Buat aplikasi di **Meta for Developers** (`Use case: Manage messaging & content on Instagram`) dan aktifkan **Instagram API with Instagram Login**.
2. Catat `IG_APP_ID` dan `IG_APP_SECRET`, lalu atur Valid OAuth Redirect URI ke `<URL-BACKEND>/auth/instagram/callback`.
3. Isi variabel environment di `eduwisata-backend`: `IG_APP_ID`, `IG_APP_SECRET`, `IG_REDIRECT_URI`, dan `ADMIN_KEY` (atau `IG_ACCESS_TOKEN` langsung).
4. Buka `eduwisata-dashboard` menu **Instagram**, klik **Hubungkan OAuth** (atau buka `GET <URL-BACKEND>/auth/instagram?key=<ADMIN_KEY>`), lalu selesaikan otorisasi. Backend menyimpan long-lived token (60 hari) dengan file mode `0600` di `TOKEN_STORE_PATH` dan otomatis memperbaruinya setiap 12 jam jika sisa masa aktif `< 15 hari`.
5. Cache feed disimpan 60 menit di memori (`IG_CACHE_TTL_MINUTES`). Thumbnail di-cache ke storage backend (`/api/instagram/media/...`) agar tidak bergantung pada URL CDN Instagram yang dapat kedaluwarsa.

## Deploy: Vercel (Frontend) + Render (Backend)

1. **Deploy Backend ke Render** terlebih dahulu:
   - Gunakan root directory `eduwisata-backend` (atau gunakan Blueprint `render.yaml` di root repositori).
   - Build command: `npm install && npx prisma generate`, Start command: `npm start`, Health check: `/api/health`.
   - Isi seluruh environment variable (`DATABASE_URL`, `JWT_SECRET`, `CLIENT_ORIGIN`, `IG_APP_ID`, `IG_APP_SECRET`, `IG_REDIRECT_URI`, `ADMIN_KEY`).
   - Catatan filesystem Render gratis: disk lokal tidak persisten antar deploy/restart, jadi untuk produksi penuh simpan token & media di disk persisten atau database.
2. **Deploy Frontend ke Vercel**:
   - Edit `eduwisata-page/vercel.json`, ganti `NAMA-SERVICE-KAMU` dengan URL service Render Anda.
   - Import repositori di Vercel dengan Root Directory `eduwisata-page` dan preset **Vite** (`npm run build`, output `dist`). Biarkan `VITE_API_BASE_URL` kosong agar `/api/...` diteruskan lewat rewrite Vercel.
   - *(Opsional)* Jika proyek menggunakan **Next.js** di Vercel, endpoint `/api/instagram/*` dapat dijadikan Route Handler dalam satu deploy tanpa server Render terpisah maupun cold start.
3. **Catatan paket gratis Render:** Service gratis tidur setelah ±15 menit tanpa trafik dan butuh ~1 menit bangun pada permintaan pertama (pengunjung pertama akan melihat skeleton shimmer lebih lama sementara server bangun).

