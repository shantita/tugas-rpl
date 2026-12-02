# Arsitektur Kode & Struktur Folder

Dokumen ini menjelaskan struktur folder (*codebase architecture*) pada proyek **Monthly Budgeting Web App (BudCat)** beserta alasan teknis dan rekayasa perangkat lunak di balik setiap keputusan struktur tersebut.

---

## 1. Gambaran Umum & Prinsip Desain

Proyek ini menggunakan pendekatan **TypeScript Monorepo** berbasis `npm workspaces` yang dipadukan dengan **Layered Architecture** di sisi backend, **Component-Based Architecture** di sisi frontend, serta satu paket kontrak bersama (`@monthly-budgeting-app/shared`).

Pemilihan arsitektur ini didasarkan pada tiga prinsip utama:
1. **Mudah Dipahami & Dipelihara (*Maintainability* & *Readability*):** Setiap folder mewakili satu tanggung jawab yang jelas sehingga pengembang langsung tahu di mana harus mencari atau menambah kode.
2. **Tanpa Duplikasi Kontrak (*Single Source of Truth*):** Tipe data, enum, dan konstanta bisnis didefinisikan sekali saja di `packages/shared`, lalu dipakai ulang oleh frontend dan backend.
3. **Pragmatis & Tidak *Over-Engineering* (*KISS*):** Tidak memakai lapisan abstraksi yang tidak perlu (seperti *microservices*, *message broker*, atau *repository wrapper* berlapis) karena kompleksitas domain terdiri dari 5 entitas inti (`User`, `Category`, `Budget`, `Income`, `Expense`).

---

## 2. Peta Struktur Folder Utama

```text
tugas-rpl/
├── apps/
│   ├── api/                         # Backend REST API (Express + TypeScript + Prisma)
│   │   ├── prisma/                  # Skema database (schema.prisma) & data awal (seed.ts)
│   │   ├── src/
│   │   │   ├── config/              # Konfigurasi koneksi DB singleton & JWT
│   │   │   ├── controllers/         # Orkestrasi request/response HTTP & query Prisma
│   │   │   ├── middlewares/         # Penjaga autentikasi JWT & error handler terpusat
│   │   │   ├── routes/              # Pemetaan endpoint URL ke controller
│   │   │   ├── services/            # Logika bisnis murni & kalkulasi keuangan
│   │   │   ├── validators/          # Skema validasi input berbasis Zod
│   │   │   ├── app.ts               # Konfigurasi instance Express (CORS, routing, error)
│   │   │   └── server.ts            # Entry point server HTTP lokal / Serverless export
│   │   └── tests/
│   │       ├── api/                 # Integration test endpoint API (Supertest + Vitest)
│   │       └── unit/                # Unit test logika bisnis & validasi (200 UT)
│   │
│   └── web/                         # Frontend Web App (React + Vite + Tailwind CSS)
│       ├── public/                  # Aset statis mentah (logo, maskot, audio)
│       └── src/
│           ├── components/          # Komponen UI reusable lintas halaman
│           ├── contexts/            # Global state aplikasi (AuthContext)
│           ├── pages/               # Halaman utama sesuai rute aplikasi
│           ├── services/            # Klien HTTP terpusat ke Backend API
│           ├── utils/               # Helper pemformatan Rupiah, tanggal, dan bulan
│           ├── App.tsx              # Definisi routing & proteksi halaman (Auth Guard)
│           └── main.tsx             # Titik masuk rendering React ke DOM
│
├── packages/
│   └── shared/                      # Kontrak tipe & aturan bersama (@monthly-budgeting-app/shared)
│       └── src/
│           ├── constants/           # Konstanta ambang batas status anggaran (60%, 80%, 100%)
│           ├── dto/                 # Bentuk payload response API & dashboard
│           ├── enums/               # Enum status & tipe anggaran beserta labelnya
│           ├── models/              # Interface entitas domain (tanpa tipe internal DB)
│           └── index.ts             # Barrel export untuk mempermudah import
│
├── catatan_dan_video/               # Dokumen akademik RPL, laporan P11, & bukti screenshot
├── docker-compose.yml               # Konfigurasi MySQL lokal via container (opsional)
├── HowToRun.md                      # Panduan menjalankan proyek di komputer lokal
├── PUBLISH_GUIDE.md                 # Panduan deployment ke TiDB Cloud & Vercel
├── README.md                        # Dokumentasi utama proyek
├── package.json                     # Konfigurasi npm workspaces & script monorepo
└── vercel.json                      # Konfigurasi layanan API & Web di Vercel
```

---

## 3. Diagram Ketergantungan & Alur Kerja Antar Lapisan

```mermaid
flowchart TD
    Web["apps/web (React Pages & Components)"] -->|"HTTP JSON + Bearer JWT"| Routes["apps/api/src/routes"]
    Web -->|"Import DTO, Models, Enums"| Shared["packages/shared"]
    Routes --> Middlewares["middlewares (AuthenticateToken)"]
    Middlewares --> Controllers["controllers (Orkestrasi Request & Prisma)"]
    Controllers --> Validators["validators (Zod Schema)"]
    Controllers --> Services["services (CalculationService & DemoService)"]
    Controllers --> Prisma["config/prisma.ts (TiDB / MySQL)"]
    Services -->|"Import Enums & Thresholds"| Shared
    Controllers -->|"Import DTO & Models"| Shared
    Controllers -->|"Jika Error / ZodError"| ErrorMW["middlewares/error.middleware.ts"]
```

---

## 4. Penjelasan Detail & Alasan Pemilihan Setiap Folder

### A. Mengapa Memakai Struktur Monorepo (`apps/` + `packages/`)?
- **Penjelasan:** Aplikasi dipisah menjadi *apps* (unit yang dijalankan/di-deploy: `api` dan `web`) dan *packages* (pustaka pendukung yang dipakai ulang: `shared`) dalam satu repositori dengan `npm workspaces`.
- **Alasan Memilih Pola Ini:**
  1. **Satu Perintah untuk Mengelola Proyek:** Dari root `package.json`, pengembang bisa menjalankan `npm run build`, `npm run dev`, atau `npm run test:unit` tanpa berpindah-pindah repo.
  2. **Sinkronisasi Perubahan Lintas Stack:** Saat ada pembaruan fitur (misalnya penyesuaian label *Anggaran Tidak Tetap*), perubahan di shared, backend, dan frontend dapat diuji serta di-commit bersamaan secara atomik.
  3. **Cocok untuk Deployment Monorepo:** Root `vercel.json` dapat langsung mengarahkan rute `/api/(.*)` ke `apps/api` dan `/(.*)` ke `apps/web`.

---

### B. Mengapa Ada `packages/shared/` (`models/`, `enums/`, `dto/`, `constants/`)?
- **Penjelasan:** Menyimpan kontrak data TypeScript yang dipakai bersama oleh frontend dan backend.
  - `models/`: Tipe entitas bisnis bersih (`User`, `Category`, `Budget`, `Income`, `Expense`) tanpa kolom sensitif seperti `PasswordHash`.
  - `enums/`: Nilai tetap beserta label tampilannya (`BudgetStatus`, `BudgetType`, `DailyLimitStatus`).
  - `dto/`: Format response baku seperti `ApiResponse<T>`, `DashboardSummary`, `CategoryUsage`, `DailyLimitResponse`, dan `MonthlyReport`.
  - `constants/`: Ambang batas status anggaran (`BudgetThresholds`: `SAFE_LIMIT = 60`, `WARNING_LIMIT = 80`, `MAX_LIMIT = 100`).
- **Alasan Memilih Pola Ini:**
  1. **Mencegah Ketidakcocokan Kontrak (*Type Mismatch*):** Jika nama properti DTO berubah di backend, frontend langsung memunculkan error kompilasi TypeScript saat build, bukan baru ketahuan saat aplikasi dibuka di browser.
  2. **Konsistensi Aturan Bisnis:** Nilai threshold atau label status (`Aman`, `Perlu Perhatian`, `Mendekati Batas`, `Melebihi Anggaran`) hanya ditulis di satu tempat sehingga frontend dan backend tidak pernah berbeda persepsi.
  3. **Isolasi Tipe Database:** Frontend tidak boleh bergantung pada tipe internal Prisma (`Prisma.Decimal` atau relasi database), sehingga model di `shared` berfungsi sebagai batas kontrak yang aman.

---

### C. Mengapa Backend (`apps/api/`) Menggunakan Layered Architecture?
Backend memisahkan alur pemrosesan ke dalam folder-folder spesifik berikut:

1. **`src/app.ts` vs `src/server.ts`**
   - **Fungsi:** `app.ts` hanya merangkai konfigurasi Express (CORS, JSON parser, seluruh router `/api/*`, penyajian static build opsional, dan `ErrorHandler`). Sementara `server.ts` hanya memuat `dotenv` dan memanggil `app.listen(port)` jika bukan berjalan di Vercel (`!process.env.VERCEL`).
   - **Alasan:** Pemisahan ini membuat aplikasi Express bisa di-import langsung saat pengujian API (`supertest(app)`) tanpa membuka port jaringan, serta tetap kompatibel dengan arsitektur *serverless function* Vercel.

2. **`src/routes/`**
   - **Fungsi:** Berisi file pemetaan URL per resource (`auth.routes.ts`, `category.routes.ts`, `income.routes.ts`, `expense.routes.ts`, `budget.routes.ts`, `dashboard.routes.ts`, `report.routes.ts`).
   - **Alasan:** Pengembang dapat melihat seluruh daftar endpoint API hanya dengan membaca folder `routes/` tanpa harus mencari di dalam ratusan baris logika controller.

3. **`src/middlewares/`**
   - **Fungsi:** Menangani logika lintas-endpoint: `auth.middleware.ts` (`AuthenticateToken` untuk memverifikasi JWT Bearer) dan `error.middleware.ts` (`ErrorHandler` & `HttpException` untuk menstandarkan format error JSON serta error validasi `ZodError`).
   - **Alasan:** Mencegah penulisan ulang pengecekan token dan blok `try-catch` respons error yang berulang di setiap controller.

4. **`src/validators/`**
   - **Fungsi:** Menyimpan skema validasi Zod terpisah per modul (`auth`, `budget`, `category`, `expense`, `income`, `period`).
   - **Alasan:** Aturan validasi input (seperti angka harus > 0, format tanggal valid, atau tipe anggaran `FIXED` vs `TEMPORARY`) dapat diuji secara terpisah oleh unit test dan menjaga controller tetap ringkas.

5. **`src/controllers/`**
   - **Fungsi:** Bertindak sebagai penghubung antara HTTP request, validasi Zod, query database Prisma (terfilter per `UserId`), pemanggilan service kalkulasi, dan pemetaan ke DTO response standar `{ Success, Message, Data }`.
   - **Alasan:** Mengapa tidak menambah folder `repositories/` terpisah? Karena proyek menggunakan Prisma ORM yang sudah menyediakan query builder bertipe kuat (*type-safe*). Menambah lapisan repository tambahan justru menciptakan kode *boilerplate* berulang untuk operasi CRUD sederhana.

6. **`src/services/`**
   - **Fungsi:** Menyimpan logika bisnis murni dan utilitas domain:
     - `calculation.service.ts` (`CalculationService`): Seluruh rumus saldo, sisa anggaran, persentase pemakaian, penentuan status budget, sisa hari dalam bulan, dan **Daily Spending Limit**.
     - `demo.service.ts`: Pembuatan data demo otomatis bagi user yang baru mendaftar.
   - **Alasan:** Karena `CalculationService` berupa fungsi-fungsi murni (*pure functions*) yang menerima parameter angka/tanggal (termasuk *dependency injection* `currentDate`), rumus keuangan dapat diuji secara cepat oleh puluhan hingga ratusan unit test tanpa memerlukan koneksi database aktif.

7. **`src/config/` & `prisma/`**
   - **Fungsi:** `config/prisma.ts` menerapkan pola *singleton* pada `PrismaClient` (mencegah kebocoran koneksi saat *hot-reload*), `config/jwt.ts` memvalidasi `JWT_SECRET`, sedangkan `prisma/` menyimpan `schema.prisma` dan `seed.ts`.
   - **Alasan:** Pengaturan infrastruktur terpusat di satu tempat sehingga mudah disesuaikan saat berpindah antara MySQL lokal dan TiDB Cloud.

8. **`tests/unit/` vs `tests/api/`**
   - **Fungsi:** Memisahkan pengujian unit logika bisnis murni (`tests/unit/`, termasuk 200 UT) dari pengujian integrasi HTTP (`tests/api/`).
   - **Alasan:** Menaruh `tests/` di luar `src/` memastikan hasil kompilasi TypeScript (`dist/`) di server produksi tetap bersih dari file testing, sekaligus memudahkan menjalankan `npm run test:unit` secara instan tanpa bergantung pada server atau database eksternal.

---

### D. Mengapa Frontend (`apps/web/`) Dipisah ke `pages/`, `components/`, `contexts/`, `services/`, dan `utils/`?
1. **`src/pages/`**
   - **Fungsi:** Setiap file mewakili satu halaman utuh sesuai rute URL (`DashboardPage.tsx`, `IncomesPage.tsx`, `ExpensesPage.tsx`, `BudgetsPage.tsx`, `ReportsPage.tsx`, `ProfilePage.tsx`, `LoginPage.tsx`, `RegisterPage.tsx`).
   - **Alasan:** Memudahkan penelusuran ketika ingin memperbaiki tampilan atau alur di halaman tertentu karena nama file mencerminkan nama menu di aplikasi.

2. **`src/components/`**
   - **Fungsi:** Komponen antarmuka yang dipakai ulang di banyak halaman, seperti tata letak (`Layout.tsx`, `Sidebar.tsx`, `Navbar.tsx`), kartu ringkasan (`SummaryCard.tsx`, `DailyLimitCard.tsx`), indikator visual (`BudgetProgressBar.tsx`, `StatusBadge.tsx`, `AlertBox.tsx`), dialog (`ConfirmModal.tsx`), filter periode (`MonthYearPicker.tsx`), serta elemen identitas visual (`BudgetMascot.tsx`, `MascotHeadLogo.tsx`).
   - **Alasan:** Menghindari duplikasi JSX/Tailwind antar halaman dan menjaga ukuran file di `pages/` tetap mudah dibaca.

3. **`src/services/api.service.ts`**
   - **Fungsi:** Membungkus seluruh pemanggilan `fetch()` ke endpoint backend dalam satu kelas `ApiService`. Menangani injeksi header `Authorization: Bearer <token>`, parsing error respons server, dan redirect otomatis ke `/login` saat menerima status `401`.
   - **Alasan:** Komponen React di `pages/` tidak perlu tahu URL mentah `/api/...` atau cara mengambil token dari `localStorage`. Jika suatu saat mekanisme autentikasi atau base URL berubah, cukup diubah di satu file ini.

4. **`src/contexts/AuthContext.tsx`**
   - **Fungsi:** Menyediakan state autentikasi global (`User`, `Token`, `IsLoading`, `Login`, `Register`, `UpdateProfile`, `Logout`) ke seluruh pohon komponen via `AuthProvider` dan hook `useAuth()`.
   - **Alasan:** Data user yang sedang login dibutuhkan oleh banyak komponen sekaligus (`ProtectedRoute` di `App.tsx`, `Sidebar`, `Navbar`, `ProfilePage`) tanpa perlu melakukan *prop-drilling*.

5. **`src/utils/formatters.ts`**
   - **Fungsi:** Menyediakan fungsi utilitas UI murni seperti `FormatRupiah`, `FormatDate`, dan daftar `MonthNames`.
   - **Alasan:** Menjamin seluruh tampilan angka mata uang Rupiah dan format tanggal bahasa Indonesia seragam di setiap halaman dan komponen.

6. **`public/`**
   - **Fungsi:** Menyimpan aset statis non-kode seperti `budcat-logo.svg`, gambar ekspresi di `mascot/`, efek suara di `sounds/`, serta aturan routing statis `_redirects`.
   - **Alasan:** File statis di `public/` disalin langsung oleh Vite tanpa diproses ulang sebagai modul JavaScript sehingga beban bundle aplikasi tetap ringan.

---

### E. Mengapa Dokumentasi Akademik Dipisah ke `catatan_dan_video/`?
- **Penjelasan:** Seluruh dokumen spesifikasi, ide judul, definisi masalah, user stories, laporan praktikum P11, serta bukti screenshot disimpan dalam folder `catatan_dan_video/`.
- **Alasan:** Direktori root proyek tetap bersih dan hanya menyimpan file konfigurasi penting proyek (`package.json`, `vercel.json`, `docker-compose.yml`, `README.md`, `HowToRun.md`, `PUBLISH_GUIDE.md`), sementara seluruh dokumentasi tugas RPL terkumpul rapi di satu folder khusus.

---

## 5. Kesimpulan Kesesuaian Arsitektur

Struktur folder saat ini sudah **konsisten, terstruktur, dan tepat guna** untuk skala aplikasi web full-stack RPL:
- **Kohesi tinggi:** Setiap folder mengelompokkan file dengan peran yang sama (`validators`, `controllers`, `services`, `pages`, `components`).
- **Ketergantungan searah:** `web` dan `api` bergantung pada `shared`, sedangkan `shared` tidak bergantung pada keduanya sehingga tidak terjadi *circular dependency*.
- **Siap diuji & di-deploy:** Pemisahan `tests/` dari `src/` serta `app.ts` dari `server.ts` membuat aplikasi mudah diverifikasi dengan 200 unit test dan siap di-deploy ke Vercel maupun server Node.js standar.
