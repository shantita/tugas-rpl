# Project Review: Permasalahan, Finding Bug, Fixing Bug & Small Feature

Dokumen ini mencatat hasil peninjauan ulang (*Project Review*) terhadap aplikasi **Monthly Budgeting Web App (BudCat)** beserta daftar temuan bug (*Finding Bug*), perbaikannya (*Fixing Bug*), dan penambahan fitur kecil (*Add Small Feature*).

---

## 1. Ringkasan Evaluasi (Project Review)

Setelah aplikasi berjalan dan diuji pada berbagai skenario penggunaan nyata, ditemukan 3 celah kualitas (*bug*) pada validasi input, otorisasi kategori kustom, serta konsistensi zona waktu tanggal form, dan 2 peningkatan kenyamanan & produktivitas pengguna (*small features*) pada halaman autentikasi serta laporan bulanan.

---

## 2. Finding Bug & Fixing Bug

### Bug #1 — Validasi Nama Hanya Berisi Spasi Kosong Lolos Saat Registrasi & Ubah Profil
- **Kategori:** Input Validation Bug (Backend)
- **Lokasi Awal:** `apps/api/src/validators/auth.validator.ts` (`RegisterSchema`, `UpdateProfileSchema`)
- **Finding Bug (Temuan):**
  Validasi pada `RegisterSchema` dan `UpdateProfileSchema` sebelumnya hanya memakai `z.string().min(1)` tanpa `.trim()`. Akibatnya, pengguna dapat memasukkan nama berupa spasi kosong (`"   "`), dan sistem tetap menerimanya sebagai nama yang valid.
- **Fixing Bug (Perbaikan):**
  - Menambahkan `.trim()` pada properti `Name` di `RegisterSchema` dan `UpdateProfileSchema` sehingga konsisten dengan validator `IncomeSchema` dan `ExpenseSchema`.
  - Menambahkan unit test baru di `apps/api/tests/unit/auth.business.test.ts` untuk memastikan input nama spasi ditolak dan spasi di awal/akhir dipangkas otomatis.

---

### Bug #2 — Celah Otorisasi Kepemilikan Kategori Kustom pada Anggaran & Pengeluaran
- **Kategori:** Authorization / Data Isolation Bug (Backend)
- **Lokasi Awal:** `apps/api/src/controllers/budget.controller.ts`, `apps/api/src/controllers/expense.controller.ts`
- **Finding Bug (Temuan):**
  Saat membuat atau mengubah data anggaran dan pengeluaran (`Create` & `Update`), controller sebelumnya hanya memvalidasi keberadaan kategori dengan `prisma.category.findUnique({ where: { Id: parsed.CategoryId } })`. Hal ini tidak memeriksa apakah `CategoryId` tersebut milik sistem (`UserId: null`) atau milik pengguna lain (`UserId !== userId`), sehingga berpotensi melanggar isolasi data antar pengguna.
- **Fixing Bug (Perbaikan):**
  - Membuat service terpusat `apps/api/src/services/category.service.ts` (`CategoryService.FindAccessibleCategory` dan `CategoryService.IsCategoryAccessibleToUser`) yang memfilter `OR: [{ UserId: null }, { UserId: userId }]`.
  - Menerapkan `CategoryService.FindAccessibleCategory` di seluruh endpoint `Create` dan `Update` pada `BudgetController` dan `ExpenseController`.
  - Menambahkan unit test hak akses kategori di `apps/api/tests/unit/budget.business.test.ts`.

---

### Bug #3 — Tanggal Default Form Transaksi Bergeser Mundur 1 Hari pada Pukul 00.00–06.59 WIB
- **Kategori:** Timezone / UX Bug (Frontend)
- **Lokasi Awal:** `apps/web/src/pages/ExpensesPage.tsx`, `apps/web/src/pages/IncomesPage.tsx`
- **Finding Bug (Temuan):**
  Inisialisasi dan pembacaan tanggal pada form input transaksi sebelumnya menggunakan `new Date().toISOString().split("T")[0]`. Metode `toISOString()` mengonversi waktu ke zona **UTC**. Bagi pengguna di Indonesia (WIB / UTC+7) yang mencatat transaksi antara pukul `00:00` hingga `06:59`, tanggal UTC masih berada di hari sebelumnya, sehingga form otomatis terisi tanggal kemarin.
- **Fixing Bug (Perbaikan):**
  - Menambahkan fungsi helper `FormatDateInput()` di `apps/web/src/utils/formatters.ts` yang membentuk format `YYYY-MM-DD` berdasarkan kalender lokal (`getFullYear()`, `getMonth()`, `getDate()`).
  - Mengganti seluruh pemanggilan `.toISOString().split("T")[0]` untuk nilai input `<input type="date">` di `ExpensesPage.tsx` dan `IncomesPage.tsx` dengan `FormatDateInput(...)`.

---

## 3. Add Small Features

### Fitur Kecil #1 — Toggle Show / Hide Password pada Halaman Login & Register
- **Kategori:** Usability / UX Enhancement (Frontend)
- **Latar Belakang:**
  Halaman profil (`ProfilePage.tsx`) sudah memiliki tombol intip password, sedangkan halaman `LoginPage.tsx` dan `RegisterPage.tsx` belum memilikinya. Pengguna sering kesulitan memastikan tidak ada salah ketik (*typo*) saat mengetikkan kata sandi minimal 8 karakter.
- **Implementasi:**
  - Membuat komponen *reusable* `apps/web/src/components/PasswordInput.tsx` lengkap dengan tombol ikon `Eye` / `EyeOff` serta atribut aksesibilitas (`title` dan `aria-label`).
  - Mengintegrasikan `PasswordInput` ke halaman `LoginPage.tsx` dan `RegisterPage.tsx`.

### Fitur Kecil #2 — Export Laporan Keuangan Bulanan ke CSV
- **Kategori:** Productivity / Reporting Enhancement (Frontend)
- **Latar Belakang:**
  Mahasiswa sering membutuhkan arsip laporan keuangan bulanan dalam bentuk file tabel untuk dibuka ulang di Excel/Google Sheets atau dilampirkan sebagai dokumentasi pengeluaran bulanan.
- **Implementasi:**
  - Membuat modul utilitas `apps/web/src/utils/exportCsv.ts` (`DownloadMonthlyReportCsv`) dengan UTF-8 BOM serta escaping CSV standar RFC 4180 agar karakter bahasa Indonesia terbaca rapi di Excel.
  - File CSV mencakup ringkasan keuangan, rincian pemasukan (Tetap vs Tidak Tetap), evaluasi anggaran per kategori, dan pengeluaran per kategori.
  - Menambahkan tombol **"Unduh CSV"** di sebelah pemilih periode pada `apps/web/src/pages/ReportsPage.tsx`.

---

## 4. Verifikasi Hasil Perbaikan

Seluruh perubahan telah diverifikasi pada branch `v1.0_dev` menggunakan rangkaian pengujian otomatis dan build penuh:
- **Unit Test (`npm run test:unit`):** Seluruh unit test (termasuk test tambahan untuk validasi nama spasi dan isolasi kategori) lulus **100%**.
- **Full Monorepo Build (`npm run build`):** Kompilasi TypeScript dan bundling `shared`, `api`, serta `web` selesai tanpa error.
