# Aplikasi Absensi WFH Karyawan

Aplikasi web untuk absensi karyawan Work From Home. Karyawan melakukan check in dan check out dengan foto bukti, sedangkan admin HRD mengelola data karyawan dan memantau absensi (view only). Dibuat sebagai tes Fullstack Developer Dexa Group.

## Fitur

**Karyawan**
- Login
- Check in dengan foto bukti
- Check out dengan foto bukti dan catatan pekerjaan
- Riwayat absensi pribadi (waktu check in, waktu check out, catatan, kedua foto)

**Admin HRD**
- Tambah, ubah, aktif/nonaktifkan, dan hapus karyawan (menghapus karyawan juga menghapus data absensi dan fotonya)
- Rekap absensi seluruh karyawan dengan filter tanggal dan karyawan, serta pratinjau foto (view only)

**Aturan**
- Satu kali check in dan satu kali check out per karyawan per hari
- Waktu absen dicatat oleh server, bukan oleh browser
- Identitas karyawan diambil dari token login, bukan dari data yang dikirim
- Foto: JPG, PNG, atau WEBP, maksimal 5 MB

## Teknologi

| Bagian | Teknologi |
|---|---|
| Backend | NestJS (TypeScript), microservices via TCP |
| Database | MySQL, TypeORM |
| Autentikasi | JWT, bcrypt |
| Frontend | React (Vite), React Router, Axios |

## Arsitektur

```
                      HTTP :3000
Frontend (React) ───────────────► API Gateway ──TCP :4002──► auth-service
   :5173                                      ├─TCP :4001──► employee-service    (DB: dexa_employees)
                                              └─TCP :4003──► attendance-service  (DB: dexa_attendance)
```

| Aplikasi | Port | Tugas |
|---|---|---|
| api-gateway | 3000 (HTTP) | Pintu masuk untuk frontend: validasi, pengecekan token dan peran, upload foto, meneruskan permintaan ke service |
| auth-service | 4002 (TCP) | Login, membuat dan memverifikasi JWT |
| employee-service | 4001 (TCP) | Data master karyawan |
| attendance-service | 4003 (TCP) | Data absensi |

## Cara menjalankan

### Prasyarat
- Node.js 18 atau lebih baru
- MySQL (misalnya lewat Laragon) berjalan di port 3306
- DBeaver atau klien MySQL lain (untuk membuat database)

### Langkah-langkah

1. **Buat database.** Jalankan isi `schema.sql` di klien MySQL. Ini membuat `dexa_employees` dan `dexa_attendance`. Tabel dibuat otomatis oleh service saat pertama kali berjalan.
2. **Atur environment.** Di setiap folder service, salin `.env.example` menjadi `.env`. Sesuaikan `DB_USER` dan `DB_PASS` di `employee-service` dan `attendance-service`, dan ubah `JWT_SECRET` di `auth-service`. Di `frontend`, salin `.env.example` menjadi `.env`.
3. **Install dependensi** di tiap folder: `api-gateway`, `auth-service`, `employee-service`, `attendance-service`, dan `frontend`.
   ```
   npm install
   ```
4. **Jalankan lima terminal**, satu per folder. Urutan bebas.
   ```
   cd employee-service    && npm run start:dev
   cd auth-service        && npm run start:dev
   cd attendance-service  && npm run start:dev
   cd api-gateway         && npm run start:dev
   cd frontend            && npm run dev
   ```
   <!-- sesuaikan: jika script npm run dev di folder induk sudah menjalankan kelima aplikasi, tambahkan baris di sini -->
5. Buka http://localhost:5173.

### Akun uji
- Admin (dibuat otomatis saat pertama kali berjalan): `admin@dexa.com` / `admin123`
- Akun karyawan dibuat oleh admin di menu Data karyawan.

## Alur uji singkat
1. Login sebagai admin, tambah karyawan baru.
2. Logout, login sebagai karyawan tersebut, lakukan check in (foto), lalu check out (foto dan catatan).
3. Login sebagai admin, buka Rekap absensi, dan lihat data beserta foto.

## Endpoint (api-gateway)

| Method | Path | Akses |
|---|---|---|
| POST | /auth/login | publik |
| GET | /auth/me | login |
| GET, POST | /employees | admin |
| GET, PUT, DELETE | /employees/:id | admin |
| POST | /attendance (multipart: photo) | karyawan, check in |
| PATCH | /attendance/checkout (multipart: photo, note) | karyawan, check out |
| GET | /attendance/me | karyawan |
| GET | /attendance?from=&to=&employeeId= | admin (view only) |

## Keputusan desain

- **Database per service.** Tidak ada foreign key antara absensi dan karyawan. Untuk rekap admin, gateway mengambil data absensi lalu menggabungkan nama karyawan dari employee-service.
- **Verifikasi token terpusat.** Gateway tidak memeriksa JWT sendiri, tetapi bertanya ke auth-service, sehingga kunci rahasia hanya ada di satu tempat.
- **Foto disimpan di gateway** (`api-gateway/uploads`), sedangkan database hanya menyimpan alamat file.
- **Menghapus karyawan** dilakukan berurutan oleh gateway: hapus karyawan, hapus absensinya, lalu hapus file fotonya.

## Keterbatasan dan rencana pengembangan

- Struktur tabel dibuat otomatis (`synchronize: true`). Untuk production sebaiknya memakai migration.
- Penghapusan karyawan dan absensinya tidak atomik antar service. Jika service absensi mati saat penghapusan, data absensi tersisa. Pendekatan yang lebih kuat adalah event dengan message broker.
- Belum ada test otomatis dan belum ada Docker Compose.
- Token disimpan di localStorage. Cookie httpOnly lebih aman.
- Zona waktu mengikuti zona waktu server.

## Masalah umum

| Gejala | Penyebab | Solusi |
|---|---|---|
| `ECONNREFUSED 127.0.0.1:3306` | MySQL belum berjalan | Nyalakan MySQL |
| `Unknown database` | Database belum dibuat | Jalankan `schema.sql` |
| Respons 503 | Salah satu service mati | Periksa terminal tiap service |
| `EADDRINUSE` | Port sudah dipakai | Tutup proses lama |

## Catatan pengerjaan

<!-- Isi bagian ini dengan kata-kata Anda sendiri dan sesuai kenyataan. Contoh (hanya pakai jika benar):
Saya menggunakan asisten AI (Claude) untuk menyusun kerangka awal dan membantu memahami konsep NestJS dan microservices. Fitur check out, penghapusan karyawan beserta data absensinya, dan perbaikan bug integrasi saya kerjakan dan uji sendiri. -->
