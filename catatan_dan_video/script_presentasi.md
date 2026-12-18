# Script Presentasi Proyek Akhir — Rekayasa Perangkat Lunak (RPL)

**Judul Proyek:** Monthly Budgeting Web App (**BudCat**)  
**Estimasi Durasi:** 8–10 Menit  
**Catatan Pembawaan:** Gunakan nada santai namun terstruktur. Bagian bertanda `[SLIDE]` adalah panduan visual layar, dan bagian kutipan adalah naskah yang dapat langsung diucapkan.

---

## Pembukaan (30 Detik)

`[SLIDE 1: Judul Proyek — BudCat: Monthly Budgeting Web App]`

> "Selamat pagi/siang Bapak/Ibu Dosen dan teman-teman semua. Hari ini saya/kami akan mempresentasikan proyek akhir mata kuliah Rekayasa Perangkat Lunak, yaitu **BudCat (Monthly Budgeting Web App)** — sebuah aplikasi web full-stack untuk membantu mahasiswa mengelola uang saku bulanan lengkap dengan panduan batas belanja harian atau **Daily Spending Limit**."

---

## 1. Masalah dan Pengguna Sasaran (± 1,5 Menit)

`[SLIDE 2: Masalah Nyata & Target Pengguna]`

> "Kami berangkat dari masalah nyata yang sangat sering dialami oleh **mahasiswa perantau atau anak kos** berusia sekitar 18–24 tahun yang umumnya menerima uang saku satu kali dalam sebulan.
>
> Ada empat masalah utama yang kami temukan:
> 1. **Pengeluaran kecil tidak tercatat** — jajan, makan, dan transportasi sering keluar tanpa disadari ke mana perginya.
> 2. **Tidak ada batas per kategori** — akibatnya satu pos pengeluaran, misalnya hiburan, diam-diam menghabiskan jatah makan atau kos.
> 3. **Baru sadar setelah terlambat** — saldo baru ketahuan menipis padahal masih tersisa belasan hari menuju kiriman uang berikutnya.
> 4. **Angka sisa saldo saja membingungkan** — misalnya sisa uang Rp250.000 terdengar masih banyak, tapi mahasiswa tidak tahu berapa uang yang sebenarnya aman dipakai **hari ini** jika masih harus bertahan 10 hari lagi.
>
> **Bagaimana BudCat membantu mereka?**  
> BudCat hadir sebagai aplikasi web responsif yang bisa dibuka langsung dari browser laptop maupun HP tanpa instalasi rumit. Pengguna cukup mencatat pemasukan dan pengeluaran per kategori, membagi anggaran menjadi **Anggaran Tetap** (rutin tiap bulan seperti kos) dan **Anggaran Tidak Tetap** (khusus bulan tertentu), lalu sistem otomatis menghitung **Daily Spending Limit** dan menampilkan peringatan dini sebelum anggaran benar-benar habis."

---

## 2. Fitur yang Selesai (± 1,5 Menit)

`[SLIDE 3: Fitur Inti & Perbandingan Target Awal vs Hasil Akhir]`

> "Berikut adalah fitur-fitur inti yang sudah selesai dibangun dan berjalan penuh:
> 1. **Autentikasi & Profil Aman:** Register, login, ganti nama/password dengan hashing `bcrypt`, token `JWT`, serta tombol *Show/Hide Password* di seluruh form kata sandi.
> 2. **Manajemen Kategori:** Kategori bawaan sistem plus kebebasan menambah kategori kustom pribadi yang terisolasi per pengguna.
> 3. **Manajemen Pemasukan & Pengeluaran:** Pencatatan transaksi lengkap dengan filter bulan/tahun, pencarian kata kunci, pembeda pemasukan **Tetap** vs **Tidak Tetap**, dan dialog konfirmasi hapus.
> 4. **Pengaturan Anggaran (Tetap & Tidak Tetap):** Mendukung *Anggaran Tetap* yang berlaku otomatis setiap bulan dan *Anggaran Tidak Tetap* untuk kebutuhan insidental bulan tertentu, lengkap dengan pencegahan duplikasi.
> 5. **Dashboard & Daily Spending Limit (Fitur Pembeda):** Menampilkan ringkasan saldo, progress bar per kategori dengan 4 status (*Aman, Perlu Perhatian, Mendekati Batas, Melebihi Anggaran*), peringatan dini saat pemakaian $\ge 80\%$, dan rekomendasi batas belanja aman per hari.
> 6. **Laporan Bulanan & Export CSV:** Visualisasi grafik arus kas & perbandingan anggaran menggunakan `Chart.js`, rekomendasi evaluasi bulan depan, serta tombol **Unduh CSV**."

### Tabel Perbandingan Target Proyek Awal vs Hasil Akhir

| Aspek Target Awal (`project_spec.md` & `definisi_masalah.md`) | Status | Hasil Akhir yang Dicapai |
|---|---|---|
| Register, Login, Logout + Proteksi JWT | Selesai | Berjalan penuh + fitur tambahan *Show/Hide Password* & halaman Profil |
| Kategori bawaan & kategori kustom | Selesai | Berjalan penuh + validasi isolasi hak akses kategori per user |
| CRUD Pemasukan & Pengeluaran + Filter Periode | Selesai | Berjalan penuh + pencarian kata kunci & perbaikan tanggal lokal WIB |
| Pengaturan Anggaran Tetap & Tidak Tetap | Selesai | Berjalan penuh + proteksi bentrok antara anggaran tetap & tidak tetap |
| Perhitungan Daily Spending Limit & 4 Ambang Batas | Selesai | Berjalan penuh sesuai spesifikasi (termasuk penanganan kondisi khusus) |
| Laporan Bulanan dengan Grafik Bar | Selesai | Berjalan penuh dengan 3 tab grafik (`Chart.js`) + **Unduh CSV** *(tambahan)* |
| Pengujian Otomatis (`Vitest`) | Selesai (Melampaui Target) | Dari target awal 61 unit test menjadi **203 unit test** lolos 100% + API test |
| Deployment Online | Selesai | Live di **Vercel** terhubung ke database **TiDB Cloud (MySQL)** |

> "Sesuai ruang lingkup awal, fitur seperti integrasi mutasi bank otomatis, OCR struk, dan aplikasi mobile native memang sengaja tidak dikerjakan agar fokus MVP terselesaikan tepat waktu."

---

## 3. Arsitektur Aplikasi (± 1,5 Menit)

`[SLIDE 4: Diagram Arsitektur & Alur Data]`

> "Secara teknis, proyek ini dibangun menggunakan arsitektur **TypeScript Monorepo** (`npm workspaces`) yang memisahkan `apps/web` (Frontend), `apps/api` (Backend), dan `packages/shared` sebagai satu sumber kontrak tipe data dan aturan bisnis (*Single Source of Truth*).
>
> Alur datanya berjalan sebagai berikut:"

```mermaid
flowchart TD
    User["Pengguna (Browser Laptop / HP)"] -->|"Interaksi UI"| Web["Frontend: apps/web (React + Vite + Tailwind)"]
    Web -->|"HTTP JSON + Bearer JWT via ApiService"| Routes["Backend Routes: apps/api/src/routes"]
    Web -.->|"Import DTO, Models, Enums"| Shared["Shared Contract: packages/shared"]
    Routes --> AuthMW["Middleware: AuthenticateToken (JWT)"]
    AuthMW --> Controllers["Controllers (Auth, Budget, Expense, Income, Dashboard, Report)"]
    Controllers --> Validators["Validators: Skema Zod"]
    Controllers --> Services["Services: CalculationService & CategoryService"]
    Services -.->|"Import Thresholds & Enums"| Shared
    Controllers -->|"Query Type-Safe Terfilter UserId"| Prisma["Prisma ORM (config/prisma.ts)"]
    Prisma <-->|"SQL / SSL"| DB[("Database: TiDB Cloud / MySQL")]
```

> "Ketika pengguna berinteraksi di antarmuka React (`apps/web`), request dikirim lewat `ApiService` dengan token JWT ke lapisan `routes` di Express (`apps/api`). Middleware memverifikasi identitas user, lalu `controllers` memvalidasi input menggunakan Zod (`validators`), menjalankan rumus keuangan di `CalculationService` (`services`), dan mengambil data milik user tersebut saja lewat Prisma ORM ke database TiDB/MySQL. Di tengahnya, `packages/shared` memastikan tipe DTO dan ambang batas persentase (60%, 80%, 100%) selalu konsisten antara frontend dan backend."

---

## 4. Demo Langsung (± 2,5 Menit)

`[DEMO SCREENSHARE: Buka aplikasi web BudCat di browser]`

### A. Alur Utama (*Happy Path*) — Dari Login hingga Daily Spending Limit Ter-update
1. **Login Akun Demo:**
   > "Pertama, kita masuk menggunakan tombol **Masuk Sebagai Akun Demo** (`demo@mahasiswa.ac.id`), dan kita juga bisa menguji tombol ikon mata (*Show/Hide Password*) di input kata sandi."
2. **Amati Kondisi Awal di Dashboard:**
   > "Di halaman **Dashboard**, kita bisa melihat ringkasan saldo, total anggaran bulan berjalan, dan kartu **Daily Spending Limit** saat ini beserta status anggarannya per kategori."
3. **Tambah Pengeluaran Baru:**
   > "Sekarang kita masuk ke menu **Pengeluaran**, klik **Tambah Pengeluaran**, pilih kategori **Makanan**, masukkan nominal misalnya `Rp50.000`, isi keterangan *'Makan siang dan kopi'*, lalu simpan."
4. **Verifikasi Hasil Real-Time di Dashboard & Laporan:**
   > "Ketika kita kembali ke **Dashboard**, angka Total Pengeluaran bertambah, Sisa Anggaran berkurang, progress bar kategori Makanan langsung bergeser, dan nilai **Daily Spending Limit** otomatis dihitung ulang secara real-time. Lalu di halaman **Laporan**, kita bisa melihat grafik pengeluarannya dan langsung mengunduh arsip Excel-nya lewat tombol **Unduh CSV**."

### B. Kondisi Gagal (*Negative Path*) — Penanganan Input Tidak Valid
> "Selanjutnya, kita uji bagaimana aplikasi merespons kondisi gagal atau input tidak valid."
1. Buka kembali modal **Tambah Pengeluaran** (atau **Tambah Pemasukan / Anggaran**).
2. Masukkan nominal **`0`** atau **`-50000`**, lalu tekan **Simpan**.
   > "Di sini aplikasi langsung menolak permintaan dan menampilkan pesan error yang ramah: **'Jumlah pengeluaran harus lebih besar dari 0'** — baik di validasi form antarmuka maupun di backend API (`400 Bad Request` dari validator Zod) sehingga data tidak valid tidak pernah masuk ke database."
3. *(Opsional tambahan bila sempat)*: Tunjukkan juga di halaman **Anggaran** bahwa membuat anggaran ganda pada kategori & bulan yang sama akan ditolak dengan pesan jelas tanpa menyebabkan crash.

---

## 5. Pengujian dan UAT (± 1,5 Menit)

`[SLIDE 5: Hasil Pengujian Otomatis, UAT & Temuan Penting]`

> "Untuk memastikan kualitas aplikasi sebelum digunakan pengguna, kami melakukan dua lapis pengujian:
>
> **Pertama, Pengujian Otomatis (*Automated Testing*):**  
> Kami menjalankan **203 Unit Test** menggunakan **Vitest** across 7 file pengujian — menguji rumus saldo, persentase penggunaan, 4 ambang batas status anggaran, kalkulasi **Daily Spending Limit** (termasuk pembagian dengan nol, periode berakhir, dan budget terlampaui), validasi input Zod, serta simulasi Quality Gate CI/CD (`FAILED` memblokir build vs `PASSED` meloloskan build). Seluruh **203 unit test lulus 100%** dan dilengkapi integration test endpoint API dengan `Supertest`.
>
> **Kedua, Uji Coba Pengguna (UAT) & Project Review:**  
> Aplikasi ini diuji coba langsung oleh **[isi: tim pengembang dan rekan mahasiswa / nama penguji UAT Anda]** pada skenario utama: registrasi & login, pencatatan pemasukan dan pengeluaran harian, pengaturan anggaran tetap vs tidak tetap, pemantauan Daily Spending Limit di laptop maupun smartphone, hingga unduh laporan CSV."

### Temuan Penting & Tindak Lanjut

1. **Temuan Penting yang Sudah Ditindaklanjuti (*Closed*):**
   - **Temuan:** Saat pengujian input transaksi di jam dini hari (`00.00–06.59 WIB`), tanggal default pada form masih terbaca kemarin karena fungsi `toISOString()` memakai waktu UTC. Selain itu ditemukan celah validasi nama berisi spasi kosong saat registrasi dan pengecekan kepemilikan kategori kustom di backend.
   - **Tindak Lanjut:** Kami menambahkan helper tanggal kalender lokal (`FormatDateInput`) di frontend, menambahkan `.trim()` pada validator nama, serta membuat `CategoryService.FindAccessibleCategory` di backend yang langsung diverifikasi oleh unit test tambahan.

2. **Temuan / Keterbatasan yang Masih Terbuka (*Open*) & Dampaknya bagi Pengguna:**
   - **Pencatatan Transaksi Masih Manual (Belum Ada Mutasi Bank/OCR Struk) & Penyimpanan JWT di `localStorage`:**  
     - *Dampak bagi pengguna:* Mahasiswa tetap perlu meluangkan beberapa detik untuk menginput pengeluaran secara manual agar angka **Daily Spending Limit** tetap akurat. Selain itu, penyimpanan JWT di `localStorage` memiliki risiko jika terjadi serangan XSS dibandingkan `HttpOnly cookie`, sehingga menjadi agenda peningkatan keamanan pada pengembangan versi berikutnya.

---

## Penutup (15 Detik)

> "Demikian presentasi proyek akhir **BudCat (Monthly Budgeting Web App)** dari kami. Aplikasi sudah live, seluruh dokumentasi serta kode sumber tersedia di GitHub, dan siap menerima masukan maupun pertanyaan dari Bapak/Ibu Dosen dan teman-teman. Terima kasih."
