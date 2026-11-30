# Absensi Seminar NSA (`absensi.nsa.or.id`)

Aplikasi web absensi multi-seminar milik **Nusantara Sustainable Aquatic (NSA)** yang dibangun dengan Laravel 12, React (Inertia.js), dan Tailwind CSS v4 dengan pendekatan **mobile-first**.

## Fitur Utama

- **Halaman Publik Peserta (`/s/{slug}`)**: tanpa navbar maupun tautan ke admin. Peserta membuka tautan atau QR code seminar, mengisi 5 field wajib, dan tercatat hadir. Submit ulang dengan email yang sama pada seminar yang sama menampilkan halaman sukses *"Kehadiran Anda Sudah Tercatat"*.
- **Area Admin (`/admin`, login di `/admin/login`)**: dilindungi middleware khusus admin, rate limit login, header `X-Robots-Tag: noindex, nofollow`, `<meta name="robots" content="noindex, nofollow">`, dan `Disallow: /admin` di `robots.txt`.
- **Dashboard & Manajemen Seminar**: metrik total peserta, terdaftar hari ini (WITA), grafik kehadiran per jam, 5 instansi terbanyak, CRUD seminar, upload foto sampul, toggle buka/tutup absensi, salin tautan, dan unduh QR code (PNG).
- **Daftar & Detail Peserta**: daftar berbentuk kartu dengan pencarian nama/instansi/email, filter seminar, dan pagination.
- **Laporan & Ekspor**: filter rentang tanggal, ekspor ke **Google Spreadsheet** (via queue job & Service Account, akses edit hanya untuk email admin yang sedang login), **Excel (`.xlsx`)**, dan **PDF (`.pdf`)** dengan kop NSA.

---

## Persyaratan Server Produksi

- PHP >= 8.2 dengan ekstensi: `pdo_mysql`, `mbstring`, `xml`, `zip`, `gd`, `fileinfo`, `openssl`, `curl`, `bcmath`
- MySQL 8.0+ / MariaDB 10.6+
- Composer 2.x
- Node.js 20+ & npm (untuk build aset saat deploy)
- Nginx atau Apache dengan HTTPS (TLS/SSL)
- Supervisor (untuk menjalankan `php artisan queue:work` guna ekspor Google Spreadsheet)

---

## Daftar Variabel `.env`

| Variabel | Wajib | Contoh Nilai Produksi | Keterangan |
|---|---|---|---|
| `APP_NAME` | Ya | `"Absensi Seminar NSA"` | Nama aplikasi |
| `APP_ENV` | Ya | `production` | Mode lingkungan |
| `APP_KEY` | Ya | `base64:...` | Hasil `php artisan key:generate` |
| `APP_DEBUG` | Ya | `false` | Wajib `false` di produksi |
| `APP_URL` | Ya | `https://absensi.nsa.or.id` | URL publik utama |
| `APP_TIMEZONE` | Ya | `Asia/Makassar` | Timezone aplikasi (WITA) |
| `APP_LOCALE` | Ya | `id` | Bahasa antarmuka & format tanggal |
| `APP_FAKER_LOCALE` | Tidak | `id_ID` | Locale data dummy seeder |
| `DB_CONNECTION` | Ya | `mysql` | Driver database |
| `DB_HOST` | Ya | `127.0.0.1` | Host MySQL |
| `DB_PORT` | Ya | `3306` | Port MySQL |
| `DB_DATABASE` | Ya | `absensi_nsa` | Nama database |
| `DB_USERNAME` | Ya | `nsa_absensi_user` | User MySQL |
| `DB_PASSWORD` | Ya | `(password kuat)` | Password MySQL |
| `SESSION_DRIVER` | Ya | `database` | Penyimpanan sesi |
| `SESSION_SECURE_COOKIE` | Ya | `true` | Aktifkan cookie aman di HTTPS |
| `QUEUE_CONNECTION` | Ya | `database` | Driver antrean untuk job Google Sheets |
| `CACHE_STORE` | Ya | `database` | Penyimpanan cache & rate limiter |
| `ADMIN_NAME` | Ya* | `"Admin NSA"` | Nama admin awal untuk seeder |
| `ADMIN_EMAIL` | Ya* | `admin@nsa.or.id` | Email admin awal untuk seeder |
| `ADMIN_PASSWORD` | Ya* | `(password kuat)` | Password admin awal (akan di-hash) |
| `GOOGLE_SERVICE_ACCOUNT_PATH` | Opsional | `storage/app/google/service-account.json` | Lokasi file JSON Service Account Google |

---

## Langkah Deploy ke `absensi.nsa.or.id`

1. **Clone repositori dan siapkan direktori**:
   ```bash
   git clone <repo-url> /var/www/absensi-nsa
   cd /var/www/absensi-nsa
   cp .env.example .env
   ```

2. **Atur `.env`** sesuai tabel di atas (`APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://absensi.nsa.or.id`, kredensial MySQL, dan kredensial admin awal).

3. **Pasang dependensi dan build aset produksi**:
   ```bash
   composer install --no-dev --optimize-autoloader
   npm ci
   npm run build
   ```

4. **Siapkan kunci aplikasi, storage link, logo, dan migrasi database**:
   ```bash
   php artisan key:generate
   php artisan storage:link
   php artisan migrate --force
   ```
   Letakkan file logo resmi di `public/images/logo/Logo NSA.png`.

5. **Atur izin direktori**:
   ```bash
   chown -R www-data:www-data storage bootstrap/cache
   chmod -R 775 storage bootstrap/cache
   ```

6. **Aktifkan caching produksi**:
   ```bash
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   ```

7. **Konfigurasi Virtual Host Nginx** (arahkan `root` ke `/var/www/absensi-nsa/public`, aktifkan HTTPS dengan Certbot/Let's Encrypt).

8. **Jalankan Queue Worker via Supervisor** (agar ekspor Google Spreadsheet berjalan di background tanpa timeout):
   ```ini
   [program:absensi-nsa-worker]
   process_name=%(program_name)s_%(process_num)02d
   command=php /var/www/absensi-nsa/artisan queue:work --sleep=3 --tries=1 --timeout=120
   autostart=true
   autorestart=true
   user=www-data
   numprocs=1
   redirect_stderr=true
   stdout_logfile=/var/www/absensi-nsa/storage/logs/worker.log
   ```
   Lalu muat ulang Supervisor:
   ```bash
   sudo supervisorctl reread
   sudo supervisorctl update
   sudo supervisorctl start absensi-nsa-worker:*
   ```

---

## Cara Membuat Admin Pertama

### Opsi 1: Melalui `.env` dan `DatabaseSeeder` (lingkungan awal / staging)
Isi `ADMIN_NAME`, `ADMIN_EMAIL`, dan `ADMIN_PASSWORD` di `.env`, lalu jalankan:
```bash
php artisan db:seed
```
*(Catatan: `DatabaseSeeder` juga membuat 2 seminar contoh dan 30 peserta dummy. Untuk server produksi bersih tanpa data dummy, gunakan Opsi 2.)*

### Opsi 2: Khusus Produksi (tanpa data dummy) melalui Tinker
```bash
php artisan tinker --execute="App\Models\User::updateOrCreate(['email' => 'admin@nsa.or.id'], ['name' => 'Admin NSA', 'password' => 'GantiDenganPasswordKuat123!', 'role' => 'admin', 'email_verified_at' => now()]);"
```
Password otomatis di-hash menggunakan `bcrypt` oleh cast `hashed` pada model `User`.

---

## Cara Mengatur Google Service Account

Fitur **"Ekspor ke Google Spreadsheet"** menggunakan `google/apiclient` dengan autentikasi Service Account agar tidak perlu OAuth ulang.

1. Buka [Google Cloud Console](https://console.cloud.google.com/) dan pilih atau buat project NSA.
2. Aktifkan dua API berikut pada menu **APIs & Services > Library**:
   - **Google Sheets API**
   - **Google Drive API**
3. Buka **IAM & Admin > Service Accounts**, klik **Create Service Account** (misal: `absensi-nsa-exporter`).
4. Setelah dibuat, masuk ke tab **Keys > Add Key > Create new key > JSON**, lalu unduh file `.json`.
5. Unggah file tersebut ke server di:
   ```text
   storage/app/google/service-account.json
   ```
6. Amankan izin file agar hanya bisa dibaca oleh user web server:
   ```bash
   chmod 600 storage/app/google/service-account.json
   chown www-data:www-data storage/app/google/service-account.json
   ```
7. Pastikan variabel `.env` menunjuk ke file tersebut:
   ```env
   GOOGLE_SERVICE_ACCOUNT_PATH=storage/app/google/service-account.json
   ```
8. Pastikan email akun admin yang login ke `/admin` adalah email Google/Workspace yang valid agar dapat langsung menerima akses **Editor** pada spreadsheet hasil ekspor (file tidak pernah dibagikan sebagai tautan publik).

---

## Menjalankan Pengujian

```bash
php artisan test
```
