# UAT Management System — DOIT

Sistem manajemen **User Acceptance Test (UAT)** untuk PT Digital Optima Integra (DOIT). Repository `uat-doit-apps` menggunakan **PostgreSQL**, **Golang + Fiber v2** (REST API), serta **React + Vite + Tailwind CSS v4**. Tujuannya adalah mendokumentasikan pengujian aplikasi internal dan eksternal, mengatur akses pengguna, menyimpan skenario uji, dan mempersiapkan proses approval serta laporan UAT.

> **Status proyek (26 Oktober 2026):** autentikasi login, pembacaan profil, logout berbasis cookie, menu dinamis berdasarkan role, dan halaman frontend placeholder telah dibuat. **Fitur transaksi UAT, pengelolaan master melalui UI, eksekusi testing, approval, integrasi issue tracker, dan laporan belum selesai.** Halaman *Lupa Password* dan *Reset Password* ada di frontend, tetapi baru berfungsi penuh setelah backend tambahan, email employee, dan SMTP disiapkan. Penjelasan alur UAT di bawah merupakan **rancangan fitur berikutnya**, bukan klaim bahwa semuanya sudah dapat digunakan.

## Daftar isi

1. [Teknologi dan arsitektur](#1-teknologi-dan-arsitektur)
2. [Persyaratan sistem](#2-persyaratan-sistem)
3. [Struktur proyek](#3-struktur-proyek)
4. [Setup database PostgreSQL](#4-setup-database-postgresql)
5. [Setup backend Golang](#5-setup-backend-golang)
6. [Setup frontend React](#6-setup-frontend-react)
7. [Panduan penggunaan saat ini](#7-panduan-penggunaan-saat-ini)
8. [Role, hak akses, dan dynamic menu](#8-role-hak-akses-dan-dynamic-menu)
9. [Dokumentasi API yang sudah tersedia](#9-dokumentasi-api-yang-sudah-tersedia)
10. [Mengaktifkan lupa password](#10-mengaktifkan-lupa-password)
11. [Rancangan alur bisnis UAT](#11-rancangan-alur-bisnis-uat)
12. [Ringkasan database](#12-ringkasan-database)
13. [Keamanan dan deployment](#13-keamanan-dan-deployment)
14. [Troubleshooting](#14-troubleshooting)
15. [Roadmap](#15-roadmap)

---

## 1. Teknologi dan arsitektur

| Bagian | Teknologi | Kegunaan |
|---|---|---|
| Database | PostgreSQL | Master data, akun, menu, permission, data UAT |
| Backend | Go + Fiber **v2** | REST API, logika bisnis, autentikasi |
| Driver DB | `pgx/v5/pgxpool` | Connection pool PostgreSQL |
| Auth | JWT (`golang-jwt/jwt/v5`) + bcrypt | Verifikasi login, sesi, hash password |
| Konfigurasi | `godotenv` | Membaca `.env` backend |
| Frontend | React + Vite | Antarmuka SPA |
| Styling | Tailwind CSS **v4** | Layout dan komponen responsif |
| HTTP | Axios | Permintaan API dengan cookie |
| Navigasi | React Router | Routing halaman |
| Ikon | Lucide React | Ikon antarmuka |

```text
Browser (React + Tailwind)
    http://localhost:2190
           |
           | REST JSON + cookie uat_token
           v
Golang Fiber v2
    http://localhost:2766/api
           |
           v
PostgreSQL / uat_management
```

Port development standar: **frontend 2190**, **backend 2766**, **PostgreSQL 5432** (ubah sesuai instalasi lokal).

## 2. Persyaratan sistem

- Git dan editor (misalnya VS Code).
- Go yang kompatibel dengan dependency pada `backend/go.mod`.
- Node.js serta npm yang kompatibel dengan Vite pada `frontend/package.json` (gunakan versi Node LTS yang didukung Vite).
- PostgreSQL; schema awal disusun untuk PostgreSQL 14+.
- Opsional: pgAdmin, Postman/Insomnia, SMTP untuk reset password.

Cek instalasi di terminal:

```powershell
go version
node -v
npm -v
psql --version
```

> Jangan mengganti versi Go/Node hanya berdasarkan contoh dokumentasi; jadikan `go.mod`, `package.json`, dan error kompatibilitas yang muncul sebagai acuan.

## 3. Struktur proyek

Struktur yang digunakan dalam pengembangan:

```text
uat-doit-apps/
├── backend/
│   ├── config/
│   │   └── database.go
│   ├── controllers/
│   │   ├── auth.go
│   │   └── menu.go
│   ├── middleware/
│   │   └── auth.go
│   ├── models/              # Untuk pengembangan berikutnya
│   ├── repositories/        # Untuk pengembangan berikutnya
│   ├── utils/
│   │   └── token.go
│   ├── .env                  # Rahasia lokal, jangan commit
│   ├── go.mod
│   ├── go.sum
│   └── main.go              # Konfigurasi Fiber DAN registrasi routes
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── Brand.jsx
    │   │   └── MenuIcon.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── layouts/
    │   │   └── MainLayout.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── ForgotPassword.jsx
    │   │   ├── ResetPassword.jsx
    │   │   ├── Dashboard.jsx
    │   │   └── Placeholder.jsx
    │   ├── services/
    │   │   └── api.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── .env
    ├── vite.config.js
    ├── package.json
    └── index.html
```

**Konvensi:** seluruh route backend ditempatkan di `backend/main.go`, sesuai pilihan struktur tim. Controller berisi handler; middleware memvalidasi token; `utils/token.go` membuat/memverifikasi JWT. Nama endpoint, field JSON, dan nama fungsi perlu konsisten antara backend–frontend.

## 4. Setup database PostgreSQL

### 4.1 Membuat database

Login ke PostgreSQL melalui pgAdmin atau `psql`, lalu buat database:

```sql
CREATE DATABASE uat_management;
```

Pilih database `uat_management`. Jalankan **schema utama** dari file SQL setup proyek (`uat_management.sql`), dilanjutkan **seed user** (`seed_uat_users.sql`). Jika kedua file belum ada di repository, ambil dari berkas setup yang digunakan saat proyek dibuat dan simpan di direktori `database/` (opsional). **Jangan menjalankan schema CREATE TABLE berulang pada database yang sudah berisi data.**

Urutan instalasi database baru:

1. Buat database.
2. Jalankan `uat_management.sql` (18 tabel, dua role, menu dasar, permission, module global).
3. Jalankan `seed_uat_users.sql` (14 employee dan 14 user awal).
4. Verifikasi query berikut.

```sql
-- Dua role
SELECT role_id, role_code, role_name, allow_self_approval
FROM mst_role ORDER BY role_id;

-- User dan role
SELECT u.username, e.employee_name, r.role_code, u.is_active
FROM mst_user u
JOIN mst_employee e ON e.employee_id = u.employee_id
JOIN mst_role r ON r.role_id = u.role_id
ORDER BY u.username;

-- Menu dan aksesnya
SELECT r.role_code, m.menu_name, m.menu_path, rm.can_view
FROM mst_role_menu rm
JOIN mst_role r ON r.role_id = rm.role_id
JOIN mst_menu m ON m.menu_id = rm.menu_id
WHERE rm.can_view = TRUE
ORDER BY r.role_code, m.sort_order, m.menu_id;
```

**Akun seed:** `programmer` pada sistem sebelumnya dipetakan ke **TESTER**, sedangkan `superior` menjadi **APPROVER**. Contoh: `repi` = TESTER; `rangga` = APPROVER. Seed awal menggunakan hash bcrypt yang sama untuk seluruh akun; **wajib tetapkan password unik per akun sebelum penggunaan nyata**. README sengaja tidak menuliskan password akun atau hash-nya.

### 4.2 Aturan master data

- Satu **Customer** mempunyai banyak **Project**; satu project hanya milik satu customer.
- Nama project yang sama diperbolehkan untuk **customer berbeda**; nama project aktif yang sama pada customer yang sama dicegah dengan unique index.
- **Master Module global** (tanpa `project_id`), sehingga dapat dipakai semua project.
- Module yang diketik manual hanya masuk ke detail dokumen UAT, **bukan otomatis ke `mst_module`**.
- Scenario dan Steps yang dibuat saat mengisi UAT direncanakan untuk ditambahkan ke master agar dapat dipakai ulang.
- PIC dan Testing By mengacu ke `mst_employee`; akun login berada di `mst_user`, satu user memiliki satu role.

## 5. Setup backend Golang

Buka **Terminal 1**:

```powershell
cd C:\Users\ASUS\Documents\GitHub\uat-doit-apps\backend
go mod tidy
go build ./...
```

Jika dependency masih belum ada:

```powershell
go get github.com/gofiber/fiber/v2
go get github.com/jackc/pgx/v5/pgxpool
go get github.com/golang-jwt/jwt/v5
go get github.com/joho/godotenv
go get golang.org/x/crypto/bcrypt
go mod tidy
```

Pastikan `go.mod` menggunakan module path yang cocok dengan import di kode:

```go
module uat-doit-apps
```

### 5.1 Konfigurasi `backend/.env`

```dotenv
APP_NAME=UAT Management System
APP_PORT=2766
APP_ENV=development
FRONTEND_ORIGIN=http://localhost:2190

DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=GANTI_DENGAN_PASSWORD_DB_SENDIRI
DB_NAME=uat_management
DB_SSLMODE=disable

JWT_SECRET=GANTI_DENGAN_SECRET_ACAK_YANG_PANJANG
```

`DB_SSLMODE=disable` hanya cocok untuk PostgreSQL lokal tepercaya. Jangan pernah commit `.env` atau rahasia server.

Untuk menghasilkan JWT secret aman dari **Windows PowerShell 5.1**:

```powershell
$b = New-Object byte[] 48
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($b)
[Convert]::ToBase64String($b)
$rng.Dispose()
```

Salin hasil Base64 secara utuh ke `JWT_SECRET`. Jangan menggunakan deretan karakter `A` dari array yang gagal diisi random.

### 5.2 Menjalankan API

```powershell
go run .
```

Buka `http://localhost:2766/`; respons health check sederhana:

```json
{
  "status": "success",
  "message": "UAT Management System API Running"
}
```

**Jika `go build ./...` gagal:** pastikan ada `config.ConnectDB()`, `config.DB`, `AuthController` (`Login`, `Logout`, `Me`), `MenuController.List`, serta middleware `Auth(db)`; versi terakhir `main.go` memanggil **`middleware.Auth(config.DB)`** dan **`menuController.List`**, bukan `AuthRequired`/`GetMenus`.

## 6. Setup frontend React

Buka **Terminal 2**:

```powershell
cd C:\Users\ASUS\Documents\GitHub\uat-doit-apps\frontend
npm install
npm run dev
```

Buka **http://localhost:2190/login**.

Konfigurasi `frontend/.env`:

```dotenv
VITE_API_URL=http://localhost:2766/api
```

**Catatan:** variabel `VITE_*` diekspos ke browser. Jangan masukkan password database, token rahasia, atau JWT secret di `.env` frontend.

### 6.1 Tailwind CSS v4

`frontend/vite.config.js` minimal:

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 2190 },
})
```

`frontend/src/index.css` harus memuat:

```css
@import "tailwindcss";
```

`frontend/src/main.jsx` harus mengimpor CSS:

```jsx
import './index.css'
```

Jika layar login tampil berupa teks menumpuk tanpa desain, periksa tiga file di atas; bila perlu jalankan `npm install tailwindcss @tailwindcss/vite`, restart Vite, dan lakukan hard refresh browser (`Ctrl + Shift + R`).

### 6.2 Build frontend

```powershell
npm run build
npm run preview
```

`npm run preview` untuk melihat hasil build lokal; untuk produksi gunakan hosting yang benar dengan konfigurasi fallback SPA.

## 7. Panduan penggunaan saat ini

### 7.1 Login

1. Pastikan PostgreSQL berjalan, backend aktif di port `2766`, dan frontend aktif di `2190`.
2. Buka `http://localhost:2190/login`.
3. Masukkan **username** dan **password** sesuai akun PostgreSQL.
4. Klik **Masuk ke Dashboard**.
5. Jika berhasil, backend menaruh JWT pada cookie `uat_token` beratribut `HttpOnly`; frontend meminta profil melalui `/api/auth/me` dan menu melalui `/api/menus`.

Jika akun tidak aktif atau password salah, login ditolak. Password **tidak dapat diketahui** dari hash bcrypt; gunakan password asli atau lakukan reset jika sudah diaktifkan.

### 7.2 Dashboard dan sidebar

- Setelah login, pengguna melihat layout aplikasi: sidebar, informasi akun, dan halaman dashboard.
- **Nama menu, hirarki submenu, dan URL menu** berasal dari `mst_menu`, disaring oleh `mst_role_menu` berdasarkan role login.
- Klik grup menu untuk membuka submenu; klik item menu untuk berpindah ke route yang disediakan database.
- Dashboard dan halaman lain **masih placeholder**; tidak berarti sudah ada API CRUD atau form UAT.
- Refresh browser akan memuat ulang sesi lewat `/api/auth/me` dan `/api/menus`.

### 7.3 Logout

Klik **Logout** pada tampilan aplikasi. Cookie login di browser dihapus dan frontend mengosongkan state sesi. **Implementasi saat ini belum menerapkan revokasi JWT server-side**, jadi hal tersebut perlu disempurnakan sebelum produksi.

### 7.4 Lupa password

Buka link **Lupa password?** pada login, masukkan username, dan kirim permintaan. Alur pengiriman email hanya bekerja bila setup pada [Bagian 10](#10-mengaktifkan-lupa-password) telah selesai. Jika belum, formulir sudah ada tetapi endpoint dapat memberikan error.

## 8. Role, hak akses, dan dynamic menu

### 8.1 Dua role

| Hak akses | TESTER | APPROVER |
|---|:---:|:---:|
| Login dan dashboard | ✅ | ✅ |
| Melihat dokumen/menu UAT | ✅ | ✅ |
| Testing UAT (rencana) | ✅ | ✅ |
| Approve / Reject / Request Revision (rencana) | ❌ | ✅ |
| Self-approval (kebijakan rencana) | ❌ | ✅ |
| Master umum | Lihat | Kelola* |
| Pengaturan user/role/menu | ❌ | Kelola* |

`*` Permission sudah di-seed pada database, **tetapi UI pengelolaan dan endpoint CRUD belum tersedia**. Permission database bukan jaminan fitur sudah diimplementasikan.

### 8.2 Cara kerja menu dinamis

```text
mst_user.role_id -> mst_role_menu(role_id, menu_id)
                              |
                              v
                         mst_menu
                              |
                       GET /api/menus
                              |
                        Sidebar React
```

Field penting `mst_menu`: `menu_code` (unik), `menu_name`, `menu_path`, `parent_id`, `icon`, `sort_order`, `is_active`. Izin tiap role di `mst_role_menu`: `can_view`, `can_create`, `can_update`, `can_delete`, `can_approve`, `can_reject`, `can_request_revision`.

**Menambahkan menu sementara melalui SQL** (sampai Master Menu UI selesai):

```sql
-- Contoh menu anak di bawah Master Data
INSERT INTO mst_menu
  (parent_id, menu_code, menu_name, menu_path, icon, sort_order)
SELECT menu_id, 'MASTER_SAMPLE', 'Master Sample', '/master/sample', 'Database', 99
FROM mst_menu WHERE menu_code = 'MASTER_DATA';

-- Izinkan Approver melihat menu tersebut
INSERT INTO mst_role_menu (role_id, menu_id, can_view)
SELECT r.role_id, m.menu_id, TRUE
FROM mst_role r CROSS JOIN mst_menu m
WHERE r.role_code = 'APPROVER' AND m.menu_code = 'MASTER_SAMPLE'
ON CONFLICT (role_id, menu_id)
DO UPDATE SET can_view = EXCLUDED.can_view;
```

Setelah menambahkan menu, reload halaman agar fetch menu diulang. Untuk mencegah submenu terpotong, pastikan role juga mendapat `can_view` pada menu induk. `menu_path` harus berupa path React seperti `/master/sample`; untuk grup menu boleh `NULL`.

> **Keamanan:** sidebar yang tersembunyi bukan security boundary. Setiap endpoint CRUD/approval yang dibuat nanti **wajib melakukan authorization di backend** sesuai role/aksi.

## 9. Dokumentasi API yang sudah tersedia

Base URL: `http://localhost:2766/api`. Permintaan dari React memakai Axios dengan `withCredentials: true`.

| Method | Path | Auth | Keterangan |
|---|---|---|---|
| `GET` | `/` (di root server) | Tidak | Status API |
| `POST` | `/auth/login` | Tidak | Username/password, set cookie |
| `GET` | `/auth/me` | Ya | Profil user aktif |
| `GET` | `/menus` | Ya | Menu berdasarkan role |
| `POST` | `/auth/logout` | Cookie/sesi browser | Hapus cookie |
| `POST` | `/auth/forgot-password` | Tidak | **Opsional**, perlu addon |
| `POST` | `/auth/reset-password` | Token reset | **Opsional**, perlu addon |

### 9.1 Login

**Request** `POST /api/auth/login`:

```json
{
  "username": "repi",
  "password": "PASSWORD_ASLI_AKUN"
}
```

**Respons sukses (contoh)**:

```json
{
  "message": "Login berhasil",
  "user": {
    "user_id": 1,
    "employee_id": 1,
    "username": "repi",
    "employee_name": "Dzaki Repi Nugroho",
    "role_id": 1,
    "role_code": "TESTER",
    "role_name": "Tester"
  }
}
```

Cookie `uat_token` dikirim sebagai `Set-Cookie`. Tidak perlu menyimpan token di `localStorage`.

### 9.2 Me

`GET /api/auth/me` dengan cookie valid: mengembalikan `user_id`, `employee_id`, `username`, `employee_name`, `role_id`, `role_code`, dan `role_name` (format bergantung versi controller yang dipasang).

### 9.3 Menus

`GET /api/menus` dengan cookie valid. Contoh bentuk respons dari controller `List` saat ini:

```json
{
  "data": [
    {
      "id": 1,
      "parent_id": null,
      "code": "DASHBOARD",
      "name": "Dashboard",
      "path": "/dashboard",
      "icon": "LayoutDashboard",
      "can_create": false,
      "can_update": false,
      "can_delete": false,
      "can_approve": false,
      "children": []
    }
  ]
}
```

Contoh permission di atas ilustratif. Item nyata bergantung query PostgreSQL dan role login. Frontend menangani kedua penamaan field `name`/`menu_name` dan `path`/`menu_path` pada komponen yang relevan.

### 9.4 Uji dengan PowerShell (opsional)

```powershell
# Health check
Invoke-RestMethod http://localhost:2766/

# Login dan simpan cookie dalam sesi PowerShell
$body = @{ username = 'repi'; password = 'PASSWORD_ASLI_AKUN' } | ConvertTo-Json
Invoke-RestMethod -Method Post `
  -Uri 'http://localhost:2766/api/auth/login' `
  -ContentType 'application/json' -Body $body `
  -SessionVariable session

# Endpoint yang butuh cookie
Invoke-RestMethod -Uri 'http://localhost:2766/api/auth/me' -WebSession $session
Invoke-RestMethod -Uri 'http://localhost:2766/api/menus' -WebSession $session
```

## 10. Mengaktifkan lupa password

**Status:** UI tersedia, tetapi perlu addon backend dan layanan email sebelum aktif penuh.

1. Pastikan kolom `mst_employee.email` terisi alamat yang benar.
2. Jalankan migrasi tabel reset-token dari addon `backend-addon/sql/001_password_reset.sql` jika memang belum dijalankan.
3. Integrasikan handler `ForgotPassword` dan `ResetPassword` dari addon ke `AuthController` **setelah memeriksa kesesuaian kode backend yang saat ini digunakan**.
4. Tambahkan route ini di `backend/main.go` pada grup `auth`:

   ```go
   auth.Post("/forgot-password", authController.ForgotPassword)
   auth.Post("/reset-password", authController.ResetPassword)
   ```

5. Lengkapi variabel SMTP yang dipakai addon di backend `.env` sesuai contoh `.env.password-reset.example`; **jangan tulis kredensial SMTP ke README/Git**.
6. Uji alur: masukkan username → terima email → buka tautan `/reset-password?token=...` → buat password baru minimal 12 karakter → login ulang.

Keamanan reset password: jangan mengungkap apakah username terdaftar; token harus kuat, kedaluwarsa, single-use dan disimpan sebagai **hash**, bukan plaintext; batasi percobaan; jangan log token/tautan lengkap. Endpoint addon harus diuji integrasinya; UI saja tidak menjamin email sudah terkirim. Pertimbangkan menambahkan verifikasi TLS email dan mekanisme invalidasi sesi saat reset.

## 11. Rancangan alur bisnis UAT

> **Bagian ini adalah spesifikasi rencana implementasi berikutnya. Form transaksi UAT belum diaktifkan dalam frontend saat ini.**

### 11.1 Menyusun dokumen UAT

1. Pilih jenis dokumen **Internal** atau **External**.
2. Pilih **Company Name** dari Master Customer.
3. Pilih **Project Name** yang difilter berdasarkan customer.
4. Pilih **PIC** dari Master Employee dan isi **Document Date**.
5. Isi detail pengujian dengan kolom `No`, `Module / Menu`, `Test Scenario`, `Test Steps`, `Status`, `Testing By`, `Date`, `Remark` seperti template Excel UAT.
6. Pilih **Module global** atau ketik module manual. Module manual hanya tersimpan di dokumen.
7. Pilih Scenario/Steps dari master atau buat yang baru; tambahan manual direncanakan masuk ke master untuk digunakan kembali. Snapshot teks di detail dokumen menjaga histori.
8. Simpan sebagai **Draft**, isi hasil test, lalu **Submit** untuk approval.

### 11.2 Internal ke External

```text
Internal UAT -> Testing -> Submit -> Approved
                                        |
                                        v
                            Copy to External UAT
                                        |
                                        v
                          New External UAT (Not Tested)
                                        |
                                        v
                              Testing -> Approval
```

External UAT direncanakan **menyalin customer, project, module, scenario, dan steps** dari Internal UAT yang sudah **Approved**. Status hasil, tester, tanggal, remark, evidence dan approval **tidak ikut disalin**. `uat_header.source_uat_id` menyimpan rujukan dokumen asal.

### 11.3 Penomoran

- Internal: `IUAT-2026-000001` → format `IUAT-YYYY-######`.
- External: `EUAT-2026-000001` → format `EUAT-YYYY-######`.
- Nomor terpisah menurut jenis dan tahun, dikelola atomik dengan `sys_document_counter` pada transaksi database, **bukan `COUNT(*)`**.

### 11.4 Hasil, approval, dan revisi

- Belum diuji: **NOT TESTED** (tidak ada record eksekusi).
- Hasil eksekusi: `PASS`, `FAIL`, `BLOCKED`, `NOT_APPLICABLE`.
- Retest dibuat sebagai baris eksekusi baru (attempt berikutnya), bukan menimpa histori.
- Status dokumen: `DRAFT`, `IN_PROGRESS`, `WAITING_APPROVAL`, `APPROVED`, `REJECTED`, `REVISION_REQUESTED`.
- Approver dapat **Approve**, **Reject**, **Request Revision**; **self-approval sementara diperbolehkan** menurut setting role.
- Approval menyimpan user, keputusan, catatan dan waktu. Rencana: `REVISION_REQUESTED` dapat diperbaiki/resubmit; `REJECTED` merupakan penolakan dokumen.

### 11.5 Issue dan report

Temuan `FAIL` nantinya dapat dihubungkan ke Issue Tracker eksternal melalui `uat_issue_link` (referensi sistem, issue key, URL); mekanisme integrasi API belum ditentukan. Laporan UAT direncanakan merangkum Internal/External, Pass/Fail/Blocked, hasil approval, dan histori. Export Excel/PDF masih roadmap.

## 12. Ringkasan database

Schema awal terdiri atas **18 tabel**:

| Kelompok | Tabel |
|---|---|
| Akun dan role | `mst_role`, `mst_employee`, `mst_user` |
| Menu dan permission | `mst_menu`, `mst_role_menu` |
| Master | `mst_customer`, `mst_project`, `mst_module` |
| Test master | `mst_test_scenario`, `mst_test_step`, `mst_scenario_step` |
| Penomoran | `sys_document_counter` |
| Dokumen UAT | `uat_header`, `uat_detail` |
| Hasil dan evidence | `uat_test_execution`, `uat_test_evidence` |
| Persetujuan | `uat_approval` |
| Integrasi | `uat_issue_link` |

**Model relasi utama:**

```text
mst_customer 1---N mst_project 1---N uat_header 1---N uat_detail
                                uat_header 1---N uat_approval
                                uat_header --source_uat_id--> uat_header
                                uat_detail 1---N uat_test_execution
                                              |             |
                                              N             N
                                     uat_test_evidence  uat_issue_link
```

`uat_detail` menggunakan `module_id` **atau** `module_name_manual`. Teks scenario/steps disimpan sebagai snapshot. `uat_test_execution` merekam hasil per percobaan, sehingga NOT TESTED belum membutuhkan baris result.

## 13. Keamanan dan deployment

### 13.1 Praktik wajib sebelum produksi

- Gunakan HTTPS dan `Secure=true` untuk cookie; set `HttpOnly`, `SameSite` sesuai arsitektur domain.
- Lindungi endpoint yang mengubah data dari **CSRF** (cookie JWT otomatis dikirim browser).
- Terapkan **rate limiting** login dan reset password.
- Implementasikan **revokasi sesi/token** pada logout, disable akun dan reset password (misalnya sesi server-side atau token version/revocation).
- Pastikan izin `can_approve` dan izin CRUD selalu diperiksa **di backend**, bukan hanya sidebar.
- Pastikan cookie, CORS, dan `FRONTEND_ORIGIN` dikonfigurasi dengan origin produksi yang benar; jangan wildcard dengan credentials.
- Gunakan DB user dengan hak minimum, bukan superuser `postgres` untuk aplikasi produksi.
- Simpan `.env` dan rahasia SMTP/JWT di secret manager/environment aman; jangan commit.
- Ganti password seed yang sama menjadi password unik untuk setiap user.
- Backup database rutin, audit perubahan penting, validasi upload evidence dan batasi tipe/ukuran file.

### 13.2 `.gitignore` yang disarankan

```gitignore
# Secrets
.env
.env.*
!.env.example

# Frontend
node_modules/
dist/

# Go binaries
*.exe
*.test

# Editor / local
.vscode/
.DS_Store
```

Tambahkan pola lain seperlunya; **`package-lock.json`, `go.mod`, `go.sum` sebaiknya ikut version control**.

### 13.3 Catatan deploy

- Backend: build `go build -o uat-api .`; jalankan binary dengan env produksi dan service manager.
- Frontend: `npm ci` dan `npm run build`; host `dist/` pada web server; siapkan SPA rewrite ke `index.html`.
- Untuk domain berbeda, sesuaikan URL API, TLS, cookie policy dan CORS. `localhost` bukan konfigurasi deployment.
- Backup sebelum migrasi schema dan gunakan migrasi bernomor untuk perubahan database berikutnya.

## 14. Troubleshooting

| Masalah | Penyebab umum | Solusi |
|---|---|---|
| `npm ERR! ENOENT package.json` | Terminal bukan folder React atau project belum diinisialisasi | Masuk ke `frontend/`, pastikan `package.json` ada, jalankan `npm install` |
| Login tampil sebagai teks menumpuk | Tailwind belum aktif | Cek plugin Vite, `@import "tailwindcss"`, import `index.css`; restart Vite |
| `Network Error`/connection refused | API tidak aktif atau URL salah | Jalankan `go run .`; cek `VITE_API_URL=http://localhost:2766/api` |
| CORS error | Origin/credentials tidak cocok | Samakan `FRONTEND_ORIGIN`, cek `AllowCredentials: true` dan Axios `withCredentials: true` |
| Login 401 | Username/password tidak sesuai, user/employee/role nonaktif | Periksa username, password asli, status tabel; jangan menebak dari hash |
| `/auth/me` 401 sebelum login | Tidak ada cookie | Normal sebelum login; setelah login cek `Set-Cookie` dan domain browser |
| Sidebar kosong | Permission/menu tidak aktif atau fetch gagal | Cek query `mst_role_menu.can_view`, parent menu, Network `/api/menus` |
| Halaman menu belum ada | Menu ada, fitur belum dibuat | Saat ini route menampilkan halaman placeholder |
| `undefined: middleware.AuthRequired` | Middleware yang dibuat bernama `Auth` | Gunakan `middleware.Auth(config.DB)` |
| `menuController.GetMenus undefined` | Method controller yang dibuat bernama `List` | Gunakan `menuController.List` |
| `expected 'package', found 'EOF'` | File Go kosong | Isi file dan awali dengan deklarasi `package` |
| `could not import ...` | Dependency belum tersedia/`go.mod` salah | Jalankan `go mod tidy`; cek `go env GOMOD` dan versi Go |
| `context imported and not used` | Import tidak terpakai | Hapus import atau gunakan secara nyata |
| `column does not exist` | Kode dan schema database tidak sinkron | Cocokkan nama kolom dengan `\d table_name` atau pgAdmin |
| Lupa password tidak mengirim email | Addon/SMTP/email employee belum disiapkan | Lihat Bagian 10, cek endpoint dan log tanpa mencetak token |
| Port 2766 sudah digunakan | Instance backend lain masih hidup | Matikan proses lama atau ubah `APP_PORT` + URL frontend |

Untuk diagnosa frontend, buka DevTools → **Network** → cek request `/api/auth/login`, `/api/auth/me`, `/api/menus`; untuk backend cek terminal `go run .`. Hindari mengirim password/JWT asli dalam screenshot atau log.

## 15. Roadmap

- **Saat ini:** login/logout, pembacaan profil, dynamic menu, sidebar, placeholder, UI lupa/reset password.
- **Prioritas berikutnya:** CRUD Master Customer → Project → Module → Employee → Scenario/Steps; validasi role/permission pada API.
- **Selanjutnya:** Form UAT seperti template Excel, header/detail, pencarian dokumen, nomor IUAT/EUAT otomatis, draft dan submit.
- **Berikutnya:** test execution, retest/evidence, copy Internal → External, approval/reject/request revision, issue integration, report/ekspor.
- **Sebelum produksi:** audit keamanan, CSRF, rate limiting, reset-password email, token revocation, testing, backup dan deployment.

---

**Maintainer:** Tim pengembang DOIT · **Project:** UAT Management System · **Dokumentasi awal:** 26 Oktober 2026.

> Jika nama fungsi atau struktur code berubah di kemudian hari, perbarui README dan contoh endpoint agar selalu konsisten dengan implementasi sebenarnya.
