# Laporan Audit 02 — Frontend React (`React-Frontend`)

**Ruang lingkup:** `React-Frontend` (Core, Auth, Routing/Layout, HTTP Client, Halaman Web Publik, Portal Customer, Fitur Admin/Employee, Laporan, dan 4 Generator PDF, beserta verifikasi silang kontrak API terhadap `Golang-Backend`), diperiksa secara statis (*read-only*) pada 25 Desember 2026.  
**Sifat laporan:** Temuan faktual hasil pembelajaran dan *code review* berdasarkan kondisi kode aktual, tanpa saran perubahan kode.

---

## Ringkasan

Audit menyeluruh terhadap `React-Frontend` menemukan sejumlah ketidaksesuaian kontrak API dengan backend Go (perbedaan huruf besar/kecil status absensi, endpoint `404` pada `customerApi.getCustomerSubscription` dan `updatePasswordApi`, mismatch DTO `GetAttendanceHistory` pada slip gaji karyawan, perbedaan nominal tagihan customer tanpa PPN 11%, dan endpoint `/subscriptions/me` yang belum terhubung), celah keamanan dan isolasi state sesi di sisi klien (`localStorage`, cache TanStack Query tidak dibersihkan saat logout/timeout, HTML injection pada keempat generator PDF), bug reliabilitas jaringan (`axiosRetry` mengulang `POST` pada timeout), inkonsistensi zona waktu/locale tanggal, serta masalah UX mobile customer, PWA, tabel, dan halaman publik.

---

## A. Ketidaksesuaian Kontrak API dengan Backend

### 1. Nilai Status Absensi (`attendance`) Tidak Cocok dengan Konstanta Backend
**Lokasi:** `src/features/attendance/components/manual-input-dialog.tsx:25, 53, 88, 92, 195-197`, `src/features/attendance/components/record.tsx:69, 84, 182, 214`, `src/features/attendance/components/admin-table-history.tsx:80, 127-130, 218, 226, 232, 238`, `src/features/attendance/components/table-history.tsx:18, 63-66, 136, 144, 150, 156`, `src/pages/admin/reports/attendance.tsx:51-53, 69, 85`, `src/pages/admin/reports/employee/payroll-slip.tsx:154-156, 184, 187` (vs `Golang-Backend/constants/status.go:4-7`, `Golang-Backend/services/modules/attendance/attendance.go:323-331`)  
**Fakta:** Backend menyimpan dan memvalidasi status absensi dalam huruf kecil (`"proses"`, `"hadir"`, `"izin"`, `"libur"`). Sebaliknya, komponen frontend mengirim `"Hadir"`/`"Proses"`/`"Izin"` pada input manual, membandingkan status secara *case-sensitive* dengan Title Case (`"Hadir"`, `"Proses"`, `"Izin"`, `"Libur"`), dan memeriksa `"Selesai"` di `record.tsx:182` yang tidak pernah diproduksi backend.  
**Dampak:** Input absensi manual ditolak backend dengan HTTP `400`; panel izin pulang awal (`"Proses"`) tidak muncul; filter status dan label izin/libur di tabel tidak cocok; serta rekap laporan absensi dan slip gaji melewatkan record dari API.

### 2. Endpoint `customerApi.getCustomerSubscription` dan `updatePasswordApi` Mengarah ke Path 404
**Lokasi:** `src/lib/api/customer.ts:11-15`, `src/features/dashboard/customer-stats.tsx:20`, `src/pages/customer/subscriptions.tsx:24`, `src/lib/api/auth.ts:57-61` (vs `Golang-Backend/routers/routers.go:16-24`, `routers/modules/user/user.go:19, 21`, `routers/modules/auth/auth.go:11-16`)  
**Fakta:**
- `customerApi.getCustomerSubscription` memanggil `GET /customers/${customerId}/subscription` yang tidak terdaftar di router backend (backend menyediakan `GET /api/users/:id/subscription`, `GET /api/subscriptions/customer/:id`, dan `GET /api/subscriptions/me`). `CustomerDashboardStats` dan `CustomerSubscriptionsPage` menelan errornya melalui `.catch(() => null)`.
- `updatePasswordApi` memanggil `PUT /auth/profile/password`, padahal endpoint backend berada di `PUT /api/users/password`.  
**Dampak:** Portal customer selalu menampilkan status `"Belum Berlangganan"` meskipun memiliki langganan aktif, dan pemanggilan `updatePasswordApi` gagal `404` saat digunakan.

### 3. Ketidaksesuaian Kontrak DTO `GetAttendanceHistory` pada `PayrollSlipPage` (Employee)
**Lokasi:** `src/pages/admin/reports/employee/payroll-slip.tsx:60-64, 171-172` (vs `Golang-Backend/services/modules/attendance/attendance.go:253-272`)  
**Fakta:** Saat `isAdmin === false`, `PayrollSlipPage` memanggil `useAttendanceHistory` (`GET /api/employee/attendance/history`). Backend mengembalikan `[]models.Attendance` tanpa relasi `user` (berbeda dari `GetAllAttendance` yang mengembalikan `[]dto.Attendance` dengan `User`). Di frontend, baris 172 mengeksekusi `if (!att.user) return;`.  
**Dampak:** Seluruh record absensi karyawan pada halaman slip gaji role `employee` dilewati oleh guard `if (!att.user) return;`.

### 4. Nominal Tagihan Customer Tidak Menampilkan PPN 11% dan `total_amount` Backend
**Lokasi:** `src/features/payment/components/customer-payment-submission.tsx:187-190, 240`, `src/lib/api/payment.ts:26-28` (vs `Golang-Backend/services/modules/payment/domain/submission.go:55-68, 187-196`)  
**Fakta:** Backend menghitung `package_price`, `ppn` (11%), dan `total_amount` pada `CurrentBill`. Interface `CurrentBill` di frontend sudah mendefinisikan ketiganya, tetapi `CustomerPaymentSubmission` hanya merender `currentBill.wifi_package.price` dengan label `"Tagihan paket WiFi"`.  
**Dampak:** Rincian `package_price`, `ppn`, dan `total_amount` dari API tidak tampil pada ringkasan tagihan berjalan customer.

### 5. Endpoint Self-Service Langganan Customer (`/subscriptions/me`) dan Hook `useCustomerSubscription` Belum Terhubung
**Lokasi:** `src/lib/api/subscription.ts:19-48`, `src/features/subscriptions/hooks/use-subscriptions.ts:27-44`, `src/features/subscriptions/components/customer-subscriptions.tsx:27, 89-114` (vs `Golang-Backend/routers/modules/subscription/subscription.go:13-20`)  
**Fakta:** `lib/api/subscription.ts` tidak memiliki fungsi pemanggil untuk `GET /api/subscriptions/me`, `POST /api/subscriptions/me`, dan `POST /api/subscriptions/me/cancel`. UI customer masih mengarahkan aksi mulai/ganti paket ke WhatsApp dan tidak menyediakan pembatalan mandiri, serta hook `useCustomerSubscription` belum dipakai halaman customer.  
**Dampak:** Fitur self-service langganan backend belum dapat diakses melalui antarmuka customer.

### 6. Ketidaksinkronan Data Profil (`auth_user` vs Payload JWT) & Kontrak Tipe DTO
**Lokasi:** `src/features/auth/hooks/use-profile.ts:18-29`, `src/lib/auth-utils.ts:77-109`, `src/pages/customer/account.tsx:48-58`, `src/lib/api/users.ts:10`, `src/lib/api/attendance.ts:4, 13`, `src/lib/api/overtime.ts:11`, `src/lib/api/auth.ts:10-18`  
**Fakta:**
- `UpdateProfile` di backend memperbarui profil tanpa menerbitkan JWT baru; `useUpdateProfile` hanya memperbarui `auth_user` di `localStorage`. Komponen pemakai `getUserData()` melihat data baru, sedangkan pemakai `getUser()` (decode JWT) masih membaca `name`/`phone` lama.
- `getUserData()` diketik `Record<string, string> | null` padahal payload user berisi `id: number` dan `address: string | null`.
- `CustomerAccountPage` (`handleSaveProfile`) tidak memancarkan event `"profileUpdated"` dan mengabaikan objek error pada blok `catch`.
- `users.ts` mengetik `failed_login_attempts: number` (backend `*int64`); `attendance.ts` mengetik `user_id`/`grade` non-nullable (backend `*int64`/`*string`); `overtime.ts` mengetik `description` non-nullable (backend `*string`); dan `LoginResponse` di `auth.ts` tidak mencantumkan field `address`.

### 7. Kegagalan Ekstraksi Pesan Error pada Respons `responseType: "blob"`
**Lokasi:** `src/lib/api/payment.ts:88-93`, `src/lib/api-client.ts:35-44`, `src/lib/api-error.ts:11-16`, `src/features/payment/components/submission-table.tsx:102-107`  
**Fakta:** `getPaymentSubmissionProof` menetapkan `responseType: "blob"`. Saat backend mengirim error JSON (`{"error": "..."}`), `error.response.data` berwujud `Blob`, bukan object JSON, sehingga interceptor di `api-client.ts` dan `parseErrorMessage` gagal membaca `data.error` / `data.message`.  
**Dampak:** Pesan error spesifik dari server tidak tampil saat pengambilan gambar bukti pembayaran gagal.

### 8. Ketidaksinkronan Scope Data Role `employee` di Halaman Admin/Employee Bersama
**Lokasi:** `src/pages/employee/allowance.tsx:29-30`, `src/features/overtime/components/actions.tsx:31-32`, `src/pages/admin/payment.tsx`, `src/features/payment/components/table.tsx:112-121`, `src/features/subscriptions/components/table.tsx:107-115`  
**Fakta:**
- `EmployeeAllowancePage` dan `OvertimeActions` memanggil `useUsers()`, padahal backend untuk role `employee` hanya mengembalikan data `customer` binaannya sehingga `users.filter((u) => u.role === "employee")` selalu berjumlah `0` (`employeeCount = 0`).
- Pada `PaymentsPage` (`/employee/payments`), tab `Langganan` dan `Riwayat` menampilkan seluruh pelanggan (karena backend tidak memfilter `employee`), sedangkan tab `Pengajuan` dan dropdown modal hanya berisi pelanggan binaan employee, dan tombol Edit tetap muncul untuk semua baris.

---

## B. Keamanan Sisi Klien, Sesi, & Isolasi Cache

### 1. Penyimpanan JWT, Profil User, dan `device_id` di `localStorage`
**Lokasi:** `src/lib/auth-utils.ts:27-49`, `src/lib/api-client.ts:15-21`, `src/lib/api/auth.ts:21`  
**Fakta:** `auth_token`, `auth_user`, dan `device_id` (`crypto.randomUUID()`) disimpan di `localStorage`.  
**Dampak:** Token dapat dibaca oleh skrip apa pun pada origin aplikasi jika terjadi XSS, dan `device_id` dapat diubah atau dihapus secara lokal dari browser.

### 2. Cache TanStack Query Tidak Dibersihkan Saat Logout atau Session Timeout
**Lokasi:** `src/layouts/sidebar.tsx:638-641`, `src/pages/customer/account.tsx:31-34`, `src/components/auth/session-timeout-tracker.tsx:33-35, 42-44`, `src/main.tsx:13`  
**Fakta:** Proses logout dan timeout inaktivitas hanya memanggil `removeToken()` dan `navigate("/login")` tanpa `queryClient.clear()`. Dengan `staleTime: 300000` (5 menit) dan banyak query key yang tidak menyertakan identitas user (`["users"]`, `["payments"]`, `["subscriptions"]`, `["attendance", ...]`), cache tetap tersimpan di memori SPA.  
**Dampak:** Sisa data sesi akun sebelumnya dapat terbaca dari cache ketika berganti akun pada sesi browser yang sama tanpa refresh halaman.

### 3. Mutasi `localStorage` Selama Fase Render & Inkonsistensi Guard Auth
**Lokasi:** `src/lib/auth-utils.ts:51-75`, `src/layouts/web.tsx:31`, `src/pages/auth/login.tsx:25`, `src/layouts/app.tsx:70`, `src/App.tsx:38-44, 86`  
**Fakta:** `isAuthenticated()` menghapus `auth_token`/`auth_user` (`removeToken()`) sebagai efek samping langsung saat dipanggil di dalam fase render pada `WebLayout`, `LoginPage`, dan `AppLayout`. Selain itu, `AppLayout` mengecek `isAuthenticated()` (berbasis `auth_token`), sedangkan `ProtectedRouteGroup` mengecek `getUserData()` (berbasis `auth_user`), dan rute `/dashboard` berada di luar `ProtectedRouteGroup`.  
**Dampak:** Jika `auth_token` valid tetapi `auth_user` hilang/rusak, `AppLayout` tetap merender dashboard tanpa role sementara rute dalam `ProtectedRouteGroup` me-redirect kembali ke `/dashboard`.

### 4. Risiko HTML Injection / DOM XSS pada Keempat Generator PDF
**Lokasi:** `src/features/payment/utils/generate-pdf.ts:31-127`, `src/features/payment/utils/generate-report-pdf.ts`, `src/features/attendance/utils/generate-report-pdf.ts`, `src/features/attendance/utils/generate-payroll-slip-pdf.ts`  
**Fakta:** Keempat generator PDF menyisipkan teks dinamis (`customerName`, `customerPhone`, `customerAddress`, `employeeName`, `operatorName`, catatan izin, judul tunjangan, `packageName`, `paymentMethod`, `paymentStatus`, `createdByText`) langsung ke `element.innerHTML` tanpa escaping HTML sebelum ditempel ke `document.body`.  
**Dampak:** Input yang mengandung karakter atau markup HTML dapat dieksekusi sebagai DOM HTML saat proses ekspor PDF dijalankan.

---

## C. Reliabilitas Jaringan, Penanganan Error, & Sinkronisasi Data

### 1. `axiosRetry` Mengulang Request `POST` Saat Timeout `ECONNABORTED`
**Lokasi:** `src/lib/api-client.ts:7, 23-29`  
**Fakta:** `retryCondition` pada `axiosRetry` mengulang request hingga 2 kali untuk `isNetworkOrIdempotentRequestError(error) || error.code === "ECONNABORTED"`, dengan batas timeout 10 detik, tanpa memfilter method non-idempotent seperti `POST`.  
**Dampak:** Operasi `POST` (termasuk login dan upload bukti pembayaran) berpotensi dikirim ulang otomatis jika server lambat merespons melewati 10 detik.

### 2. Fetch Manual Tanpa Loading/Error UI & Tidak Tersinkron dengan Invalidasi Query
**Lokasi:** `src/features/dashboard/customer-stats.tsx:13-31`, `src/pages/customer/subscriptions.tsx:14-36`, `src/pages/customer/billing-history.tsx:10-35`, `src/features/dashboard/admin-stats.tsx:13-15`, `src/pages/web/subscription-page.tsx:22-25`, `src/pages/web/contact-page.tsx:23-26`  
**Fakta:**
- `CustomerDashboardStats`, `CustomerSubscriptionsPage`, dan `AdminDashboardStats` mengambil data dengan `useEffect` / `.then()` manual tanpa state loading maupun UI error/retry, serta beberapa panggilan menelan error via `.catch(() => null)` / `.catch(() => [])`. Kartu `"Tagihan Tertunda"` di `CustomerDashboardStats` juga menghitung item dari riwayat pembayaran alih-alih `getCurrentBill()`.
- `CustomerBillingHistoryPage` memakai `useEffect` + `paymentApi.getCustomerPayments` manual tanpa `useCustomerPayments`, sehingga invalidasi `["payments", customerId]` oleh `useCreatePaymentSubmission` tidak memperbarui `PaymentUserTable`.
- `SubscriptionPage` dan `ContactPage` memakai `useWifiPackages()` tanpa menangani `isLoading` maupun `isError`.

### 3. Penanganan Error Statis pada `LoginForm` dan `AppSidebar`
**Lokasi:** `src/features/auth/components/login-form.tsx:56-60`, `src/layouts/sidebar.tsx:107-109, 134-136`  
**Fakta:** `LoginForm` langsung menampilkan pesan statis `"Password salah. Silakan ulangi."` pada setiap HTTP `401` ketika `showPasswordInput` aktif; sementara `AppSidebar` membaca `err.response?.data?.error` alih-alih `parseErrorMessage` sehingga pesan error jaringan/timeout atau field `message` jatuh ke teks generik.

---

## D. Logika UI, Zona Waktu, Tabel, & Generator PDF

### 1. Inkonsistensi Zona Waktu & Locale Tanggal
**Lokasi:** `src/features/dashboard/admin-stats.tsx:21`, `src/features/dashboard/employee-stats.tsx:16-20, 36-38, 55-58`, `src/features/payment/components/customer-payment-submission.tsx:44-58`, `src/pages/admin/reports/attendance.tsx:42-46, 61, 346`, `src/pages/admin/reports/payment.tsx:33-38, 232`, `src/pages/admin/reports/employee/payroll-slip.tsx:79-103`, `src/features/payment/components/table.tsx:73`, `src/features/payment/components/detail.tsx:82`, `src/features/subscriptions/components/table.tsx:87`  
**Fakta:**
- `AdminDashboardStats` memakai tanggal UTC (`new Date().toISOString().split("T")[0]`).
- `EmployeeDashboardStats`, `AdminAttendanceReportPage`, dan `PaymentsReportPage` mem-parse `"YYYY-MM-DD"` lewat `new Date(str)` (UTC midnight) sebelum membandingkan atau mengatur jam lokal.
- `CustomerPaymentSubmission` mencampur parsing lokal dan UTC dalam satu komponen.
- `checkPayrollReleased` di `PayrollSlipPage` memakai jam lokal browser pengguna, bukan zona `Asia/Jakarta` / server.
- `PaymentTable`, `PaymentDetail`, `SubscriptionTable`, `PaymentsReportPage`, `AdminAttendanceReportPage`, dan `generatePaymentPDF` memanggil `date-fns` `format()` tanpa locale `id`.

### 2. Ketidakcocokan Logika UI pada Absensi, Slip Gaji, Pembayaran, Langganan, Paket WiFi, & User
**Lokasi:** `src/features/attendance/components/record.tsx:187`, `src/features/attendance/components/admin-table-history.tsx:227`, `src/features/attendance/components/table-history.tsx:145`, `src/pages/admin/reports/attendance.tsx:77, 91-92`, `src/pages/admin/reports/employee/payroll-slip.tsx:186, 190, 254-266`, `src/features/payment/components/form.tsx:69, 97-98`, `src/features/payment/components/actions.tsx:172`, `src/features/subscriptions/components/form.tsx:33-63, 134-147`, `src/features/subscriptions/components/actions.tsx:80, 133`, `src/features/user/components/actions.tsx:127`, `src/features/wifi-package/components/form.tsx:40-47`, `src/features/payment/components/table.tsx:66`, `src/features/wifi-package/components/table.tsx:30`, `src/features/user/components/table.tsx:44`  
**Fakta:**
- `AttendanceRecord` menampilkan jam keluar `16:00 s/d 18:00 WIB`, sedangkan batas backend adalah `17:00 WIB`.
- `AdminAttendanceTable` dan `AttendanceHistory` menampilkan teks statis `"Halfday Permission"` untuk `clock_out` izin setengah hari, sedangkan `AdminAttendanceReportPage` menampilkan jam `clock_out` aktual.
- Tarif dailywork (`70000`) dan halfday (`35000`) di-hardcode di halaman laporan absensi dan slip gaji.
- `PayrollSlipPage` hanya menambahkan tunjangan `global` ke karyawan yang sudah ada di `slipsMap` (karyawan tanpa aktivitas lain di bulan tersebut tidak memperoleh entri slip).
- `PaymentForm` menamai komentar `"Sistem Lock 14 Hari"` padahal rentang aktual adalah `H-7` sampai `H+3` (11 hari inklusif).
- `SubscriptionForm` tidak menyediakan input untuk mengubah `next_due_date` secara langsung meski modal berjudul `"Edit Paket & Jatuh Tempo"`, dan `SubscriptionActions` mengirim `.toISOString()` (UTC `00:00Z`).
- `PaymentActions` pada dialog hapus menampilkan `INV-000X` dari `id`, bukan `invoice_number`.
- Empty state tabel mengalami mismatch `colSpan`: `PaymentTable` (`7` vs 8 kolom), `WifiPackageTable` (`4` vs 3 kolom), dan `UserTable` (`6` statis vs 4 kolom di tampilan employee).
- `UserActions` menampilkan judul modal `"Edit Data Pelanggan"` termasuk saat admin mengedit role `employee`.
- `WifiPackageForm` tidak menyertakan batas `min` pada input harga paket.

### 3. Cacat Pagination, Pemotongan Tabel, & Inkonsistensi Status pada Keempat Generator PDF
**Lokasi:** `src/features/payment/utils/generate-pdf.ts:16, 18, 158-162`, `src/features/payment/utils/generate-report-pdf.ts:11-13, 63, 226-230`, `src/features/attendance/utils/generate-report-pdf.ts:234-238`, `src/features/attendance/utils/generate-payroll-slip-pdf.ts:215-219`, `src/pages/admin/reports/payment.tsx:251`  
**Fakta:**
- Keempat generator memakai loop `while (heightLeft >= 0)`, yang berpotensi menambah satu halaman kosong ketika tinggi konten tepat merupakan kelipatan tinggi halaman A4.
- Pemotongan multi-halaman membagi satu gambar canvas JPEG tanpa memperhitungkan batas baris tabel, sehingga baris tabel dapat terpotong di antara halaman.
- Fallback status pembayaran berbeda antar tempat (`"Paid"` di `generatePaymentPDF`, `"paid"` di `PaymentsReportPage`, `"SUCCESS"` di `generatePaymentsReportPDF`), dan format tanggal `generatePaymentPDF` memakai locale Inggris sedangkan `generatePaymentsReportPDF` memakai `formatFullDate` bahasa Indonesia.

---

## E. UX Mobile Customer, PWA, Halaman Web Publik, & Styling

### 1. Masalah Tata Letak & Kelengkapan UI Portal Customer
**Lokasi:** `src/features/payment/components/user/table.tsx:71-133`, `src/features/payment/components/customer-payment-submission.tsx:229-242`, `src/features/dashboard/components/payment-methods.tsx:55-57`, `src/pages/customer/account.tsx:69-99`, `src/layouts/header.tsx:167-199`  
**Fakta:** `PaymentUserTable` memakai tabel HTML 7 kolom statis pada viewport ponsel; `CustomerPaymentSubmission` kurang spasi sebelum kata `"sampai"` dan menumpuk heading/border dengan `CustomerPaymentMethods`; `CustomerAccountPage` tidak menampilkan field `Alamat` di kartu ringkasan profil; serta `Header` tetap merender pencarian dan tombol notifikasi placeholder untuk role `customer`.

### 2. Kesiapan PWA & Recovery ErrorBoundary
**Lokasi:** `index.html:2`, `public/manifest.webmanifest:9-14`, `src/main.tsx`, `src/components/common/error-boundary.tsx:75-107`  
**Fakta:** `index.html` masih memuat `<html lang="{{ $lang }}">`; `manifest.webmanifest` hanya mendaftarkan satu ikon tanpa atribut `sizes` maupun `purpose`; belum terdapat registrasi service worker; dan `ErrorBoundary.handleOnline` me-reset `isOffline` tanpa me-reset `hasError`.

### 3. Halaman Web Publik, Cakupan `i18n`, & Kelas CSS Tidak Terdefinisi
**Lokasi:** `src/pages/web/contact-page.tsx:32-36, 48, 124-131`, `src/features/subscriptions/components/customer-subscriptions.tsx:19`, `src/pages/web/activity-page.tsx:26-66`, `src/i18n/locales/id.ts`, `src/i18n/locales/en.ts`, `src/pages/web/home-page.tsx:82`, `src/features/dashboard/components/payment-methods.tsx:80`, `src/features/auth/components/login-form.tsx:159`  
**Fakta:**
- Nomor WhatsApp fallback berbeda antar komponen (`6285155010482`, `+62 821-2221-9332`/`+62 821-7813-1581`, dan `6281234567890`), serta pesan default `ContactPage` di-state saat mount sehingga tidak berubah saat bahasa diganti.
- `ActivityPage` menampilkan gambar `qris.jpeg` sebagai foto galeri publik.
- Cakupan `i18n` terbatas pada `WebLayout` dan halaman web publik; halaman login, dashboard, customer, admin, dan employee masih memakai teks statis Bahasa Indonesia.
- Kelas `animate-pulse-subtle` (`home-page.tsx:82`) dan `scrollbar-hide` (`payment-methods.tsx:80`, sedangkan `App.css` mendefinisikan `no-scrollbar`) tidak terdefinisi; `LoginForm:159` memiliki dua kelas warna teks bertabrakan (`text-slate-500` dan `text-slate-900 dark:text-white`).

---

## Batasan Audit

Audit dilakukan secara statis tanpa memodifikasi kode sumber aplikasi dan tanpa menjalankan test end-to-end terhadap server backend aktif. Seluruh temuan merujuk langsung pada isi aktual file sumber di `d:\Coding\!Project\System-Wifi\React-Frontend` dan kontrak padanannya di `d:\Coding\!Project\System-Wifi\Golang-Backend`.
