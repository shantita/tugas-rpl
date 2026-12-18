# Laporan Praktikum P11: CI/CD Pipeline & Branching Strategy

## 1. Struktur Branching Strategy

Repositori mengadopsi percabangan sesuai alur rilis dan pengujian:
- **`v1.0` (Production Baseline):** Versi rilis awal yang stabil.
- **`v1.0_dev` (Development & Staging Quality Gate):** Branch pengerjaan fitur baru, perbaikan bug, serta simulasi pipeline GitHub Actions (*FAILED* dan *PASSED*).
- **`v1.1` (Release Baseline P11):** Versi rilis setelah seluruh pengujian awal Tugas P11 di `v1.0_dev` lulus 100% (All Passed Hijau).
- **`main` (Live Production):** Branch utama yang terhubung ke Vercel (`https://budcat.vercel.app/`).

---

## 2. Alur GitHub Actions CI/CD & Simulasi Quality Gate

Pipeline otomatis dijalankan oleh GitHub Actions (`.github/workflows/ci-cd.yml`) setiap kali terdapat `push` atau `pull_request` ke `v1.0_dev`, `v1.1`, dan `main`, dengan 3 tahap berurutan:
1. **`1. Unit Test (Vitest)`** — menjalankan seluruh rangkaian unit test (`203 UT` across 7 file test).
2. **`2. Auto Build (Shared, API, Web)`** — berjalan **hanya jika** unit test lulus 100% (`needs: unit-test`).
3. **`3. Deploy (Staging / Live Production)`** — berjalan **hanya jika** build sukses (`needs: build`), lalu memicu **Vercel Deploy Hook** (`VERCEL_DEPLOY_HOOK_STAGING` / `VERCEL_DEPLOY_HOOK_PROD`) dan memverifikasi status live aplikasi.

### A. Kondisi FAILED (Simulasi Bug / Merah)
- **Tindakan:** Mengatur simulasi kesalahan logika kalkulasi pada unit test di branch `v1.0_dev` (Run `#3`).
- **Hasil:** `1 failed | 199 passed` — Job `1. Unit Test (Vitest)` berstatus **Failure (Merah)**.
- **Efek pada Alur CI/CD:**
  1. Pipeline CI/CD **otomatis berhenti** pada tahap Unit Test.
  2. Job `2. Auto Build` dan `3. Deploy` **otomatis dibatalkan (*Skipped / Blocked*)**.
  3. Aplikasi live di server produksi **tetap aman** karena kode bermasalah dicegah masuk ke build dan deployment.
- **Bukti Screenshot:**
  - GitHub Actions Run #3 (Failed & Blocked): `catatan_dan_video/screenshots_p11/screenshot_2_github_actions_failed.png`

---

### B. Kondisi PASSED (All Hijau -> Auto Build -> Auto Deploy Vercel)
- **Tindakan:** Memperbaiki unit test dan menyambungkan Deploy Hook Vercel di GitHub Secrets (`VERCEL_DEPLOY_HOOK_PROD` & `VERCEL_DEPLOY_HOOK_STAGING`).
- **Hasil:** `7 passed (7 files) | 203 passed (203 total tests • 100% Success)`.
- **Efek pada Alur CI/CD:**
  1. Job `1. Unit Test (Vitest)` berstatus **Passed (Hijau)**.
  2. Job `2. Auto Build (Shared, API, Web)` otomatis membangun seluruh workspace dan mengunggah artefak build.
  3. Job `3. Deploy` otomatis memicu **Vercel Deploy Hook** sehingga deployment baru di Vercel (`Production` untuk `main` dan `Preview` untuk `v1.0_dev`) berstatus **Ready** dan live di [`https://budcat.vercel.app/`](https://budcat.vercel.app/).
- **Bukti Screenshot:**
  - Daftar Riwayat Run GitHub Actions: `catatan_dan_video/screenshots_p11/screenshot_1_github_actions_list.png`
  - GitHub Actions Run #9 (Passed -> Auto Build -> Auto Deploy Vercel): `catatan_dan_video/screenshots_p11/screenshot_3_github_actions_passed.png`
  - Dashboard Deployments Vercel (Ready via Deploy Hook): `catatan_dan_video/screenshots_p11/screenshot_4_vercel_deployments.png`
