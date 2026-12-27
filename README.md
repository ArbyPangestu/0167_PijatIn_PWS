# PijatIn API

REST API untuk memesan layanan pijat panggilan ke rumah. Pelanggan memesan berdasarkan jadwal terapis, sedangkan admin mengelola data.

**Arby Pangestu | 20240140167 | Pengembangan Web Service 2026**

- API: https://0167-pijat-in-pws.vercel.app
- Swagger UI: https://0167-pijat-in-pws.vercel.app/api-docs

**Teknologi:** Node.js, Express.js, PostgreSQL (Supabase), Sequelize, JWT, bcrypt, Swagger, Jest, Vercel

## Fitur

| Fitur | Admin | Pelanggan |
|---|---|---|
| Pengguna | CRUDS | - |
| Layanan | CRUDS | Lihat, cari |
| Terapis | CRUDS | - |
| Jadwal | CRUDS | Lihat, cari |
| Pesanan | Lihat, cari, ubah status, hapus | Buat, lihat, cari, ubah alamat, batalkan |

Keamanan: password di-hash dengan bcrypt, JWT access token, refresh token, hak akses berbasis role, validasi input, dan rate limiting.

## Struktur Folder

```
routes/       daftar endpoint
middleware/   cek token, role, validasi, rate limit, error handler
controller/   menerima request dan mengirim response
service/      aturan bisnis
repository/   query database
models/       model dan relasi Sequelize
migrations/   pembuatan tabel
seeders/      data awal
docs/         Swagger
tests/        unit test dan integration test
```

## Menjalankan di Lokal

1. Buat database PostgreSQL `pijatin_db` dan `pijatin_test`.
2. Salin `.env.example` menjadi `.env`, lalu isi nilainya.
3. Jalankan:

```bash
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Buka http://localhost:3000/api-docs. Untuk menjalankan test, gunakan `npm test`.

## Penggunaan API

1. Login lewat `POST /api/auth/login`, lalu salin `access_token`.
2. Kirim header `Authorization: Bearer <access_token>`, atau tempel token di tombol **Authorize** pada Swagger.
3. Jika token kedaluwarsa, minta yang baru lewat `POST /api/auth/refresh`.

| Method | Endpoint | Akses |
|---|---|---|
| POST | `/api/auth/register`, `/login`, `/refresh`, `/logout` | Publik |
| GET, PUT | `/api/profile` | Admin, Pelanggan |
| GET, POST, PUT, DELETE | `/api/users` | Admin |
| GET | `/api/services`, `/api/schedules` | Admin, Pelanggan |
| POST, PUT, DELETE | `/api/services`, `/api/schedules` | Admin |
| GET, POST, PUT, DELETE | `/api/therapists` | Admin |
| GET | `/api/bookings` | Admin, Pelanggan |
| POST, PUT | `/api/bookings` | Pelanggan |
| PATCH | `/api/bookings/:id/cancel` | Pelanggan |
| PATCH | `/api/bookings/:id/status` | Admin |
| DELETE | `/api/bookings/:id` | Admin |

Detail dan ubah data memakai `/:id`. Pencarian memakai `?search=`, misalnya `/api/services?search=refleksi`. Daftar lengkap ada di Swagger UI.

## Progress

Rancangan fitur mengikuti SRS PijatIn dari mata kuliah Pengembangan Aplikasi Mobile. Implementasi API dikerjakan pada 27 Desember 2026.

| Tahap | Status |
|---|---|
| Database, model, relasi, migration, dan seeder | Selesai |
| Autentikasi, role, validasi, dan error handling | Selesai |
| Lima fitur CRUDS | Selesai |
| Swagger dan 40 test otomatis | Selesai |
| Deployment Supabase dan Vercel | Selesai |
