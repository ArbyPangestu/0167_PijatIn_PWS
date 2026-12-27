# PijatIn API

REST API untuk memesan layanan pijat panggilan ke rumah. Pelanggan memilih layanan dan jadwal terapis, sedangkan admin mengelola seluruh data.

| Informasi | Keterangan |
|---|---|
| Nama | Arby Pangestu |
| NIM | 20240140167 |
| Mata kuliah | Pengembangan Web Service (2026) |
| Teknologi | Node.js, Express.js, PostgreSQL, Sequelize, JWT, bcrypt |
| Link API | (isi link Vercel) |
| Swagger UI | (isi link Vercel)/api-docs |
| ERD dan Use Case | (isi link Google Docs) |

## Fitur

| No | Fitur | Admin | Pelanggan |
|---|---|---|---|
| 1 | Pengguna (`/users`) | CRUDS | - |
| 2 | Layanan (`/services`) | CRUDS | Lihat dan cari |
| 3 | Terapis (`/therapists`) | CRUDS | - |
| 4 | Jadwal (`/schedules`) | CRUDS | Lihat dan cari jadwal yang bisa dipesan |
| 5 | Pesanan (`/bookings`) | Lihat, cari, ubah status, hapus | Buat, lihat, cari, ubah alamat, batalkan |

Fitur pendukung: register, login, access token, refresh token, logout, dan profil.

## Struktur Folder

```
routes -> middleware -> controller -> service -> repository -> models -> PostgreSQL
```

| Folder | Tugas |
|---|---|
| `routes` | Menentukan endpoint dan siapa yang boleh mengaksesnya |
| `middleware` | Cek token, cek role, validasi input, rate limiting, dan penanganan error |
| `controller` | Menerima request dan mengirim response |
| `service` | Aturan bisnis, misalnya jadwal tidak boleh dipesan dua kali |
| `repository` | Query ke database |
| `models`, `migrations`, `seeders` | Struktur tabel, relasi, dan data awal |
| `docs` | Swagger dan diagram |
| `tests` | Unit test dan integration test |

## ERD

![ERD](docs/erd.png)

## Use Case

![Use Case](docs/use-case.png)

## Menjalankan di Lokal

1. Buat database `pijatin_db` dan `pijatin_test` di PostgreSQL.
2. Salin `.env.example` menjadi `.env`, lalu isi nilainya.
3. Jalankan:

```bash
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

4. Buka http://localhost:3000/api-docs.

Menjalankan test: `npm test`. Isi database `pijatin_test` dikosongkan setiap kali test dijalankan.

## Penggunaan API

1. Login lewat `POST /api/auth/login`, lalu salin `access_token`.
2. Kirim token pada header `Authorization: Bearer <access_token>`. Di Swagger, tempel token lewat tombol **Authorize**.
3. Jika access token kedaluwarsa, kirim `refresh_token` ke `POST /api/auth/refresh`. Setiap refresh token hanya bisa dipakai satu kali.
4. Pencarian memakai query `search`, misalnya `GET /api/services?search=refleksi`.

Bentuk response:

```json
{ "success": true, "message": "Data layanan berhasil diambil.", "data": [] }
```

```json
{ "success": false, "message": "Data yang dikirim tidak valid.", "errors": [{ "field": "email", "message": "Format email tidak valid." }] }
```

| Kode | Arti |
|---|---|
| 200, 201 | Berhasil, data berhasil dibuat |
| 400 | Data tidak valid |
| 401 | Belum login atau token tidak berlaku |
| 403 | Role tidak memiliki akses |
| 404 | Data tidak ditemukan |
| 409 | Bentrok, misalnya jadwal sudah dipesan |
| 429 | Terlalu banyak permintaan |
| 500 | Kesalahan server |

## Progress

Rancangan fitur dan entitas memakai SRS PijatIn dari mata kuliah Pengembangan Aplikasi Mobile.

| Tanggal | Progress |
|---|---|
| 27 Desember 2026 | Database, autentikasi, lima fitur CRUDS, Swagger, dan test |

## Batasan

- Penghitung rate limiting disimpan di memori, sehingga di Vercel hitungannya terpisah untuk setiap instance.
- Belum ada pembayaran digital dan upload file.
