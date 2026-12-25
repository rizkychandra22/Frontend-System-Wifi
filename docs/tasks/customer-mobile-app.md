# Task: Customer Mobile App

## Tujuan

Menyediakan pengalaman PWA khusus customer yang berorientasi pada penggunaan ponsel. Customer dapat login, melihat layanan, mengurus langganan, melakukan pembayaran, dan mengakses akun melalui navigasi bawah.

## Batasan

- Implementasi berada di React SPA dan tetap memakai backend Go yang tersedia.
- Aplikasi customer ditujukan untuk layar ponsel dan instalasi PWA.
- Admin dan karyawan tetap menggunakan layout internal yang sekarang.
- Database dan aturan bisnis pembayaran tetap dikelola backend.

## Temuan awal

- `public/manifest.webmanifest` sudah menggunakan nama Netverse Fiber dan `display: standalone`, tetapi hanya mencantumkan satu ikon.
- Belum ditemukan service worker atau registrasi service worker.
- Login saat ini dipakai bersama oleh semua role. Customer login memakai nomor telepon; admin dapat diminta password setelah respons 428.
- Customer menyimpan `device_id` di local storage. Backend mencatat dan memperbarui device customer tanpa mengunci login di device tersebut.
- Route customer sekarang adalah `/dashboard`, `/subscriptions`, dan `/billing-history`; route tersebut belum dibungkus pemeriksaan role customer khusus.
- `src/lib/api/customer.ts` meminta `/customers/{id}/subscription`, sedangkan backend menyediakan `GET /api/subscriptions/me` untuk customer. Perlu menyelaraskan kontrak ini.
- API profil di frontend memakai `/auth/profile` dan `/auth/profile/password`, sedangkan route backend saat ini ada di `/users/profile` dan `/users/password`.
- UI langganan customer masih mengarahkan mulai atau perubahan paket ke WhatsApp, meskipun backend menyediakan endpoint mulai dan pembatalan langganan.

## Task implementasi

### 1. Kontrak API dan akses role

- [ ] Selaraskan pengambilan langganan customer ke endpoint customer yang tersedia (`GET /api/subscriptions/me`).
- [ ] Pastikan error API langganan ditampilkan sebagai error, bukan dianggap customer belum berlangganan.
- [ ] Tambahkan route guard customer untuk area aplikasi customer.
- [ ] Arahkan customer sesudah login ke beranda customer.
- [ ] Pertahankan alur login admin dan karyawan yang sekarang.
- [ ] Selaraskan endpoint profil/password jika fitur Akun menyediakan perubahan profil atau password.
- [ ] Pastikan cache React Query customer dibersihkan saat logout dan saat sesi pengguna berganti.

### 2. Layout PWA customer

- [ ] Buat layout khusus customer tanpa sidebar.
- [ ] Pada header customer, ganti tombol buka sidebar dengan judul aplikasi **Netverse** dan tampilkan nama halaman aktif tepat di bawahnya.
- [ ] Buat komponen navigasi generik `src/layouts/mobile-menu.tsx` yang memilih item menu berdasarkan role.
- [ ] Isi konfigurasi awal role customer dengan navigasi bawah tetap berisi empat menu:
  - [ ] **Beranda** menuju dashboard customer.
  - [ ] **Layanan** menuju paket dan langganan customer.
  - [ ] **Pembayaran** menuju tagihan, pengajuan pembayaran, dan riwayat.
  - [ ] **Akun** menuju profil dan aksi keluar.
- [ ] Strukturkan konfigurasi agar menu role lain dapat ditambahkan kemudian tanpa membuat komponen navigasi baru.
- [ ] Tampilkan indikator menu aktif dan dukung navigasi keyboard serta pembaca layar.
- [ ] Tambahkan padding konten agar bagian terakhir halaman tidak tertutup navigasi bawah.
- [ ] Terapkan safe area bawah perangkat iOS dan ukuran target sentuh yang nyaman.
- [ ] Sederhanakan header customer agar sesuai ruang layar ponsel.

### 3. Pembatasan tampilan desktop customer

- [ ] Deteksi viewport desktop untuk role customer.
- [ ] Pada desktop, jangan render konten dan navigasi aplikasi customer.
- [ ] Tampilkan layar informasi bahwa aplikasi customer digunakan melalui ponsel; hindari halaman kosong.
- [ ] Pastikan pembatasan ini hanya mengatur presentasi frontend dan tidak menggantikan otorisasi backend.
- [ ] Pastikan tampilan desktop admin dan karyawan tidak berubah.
- [ ] Hapus item customer dari `AppSidebar`; sidebar tetap dipakai admin dan karyawan.

### 4. Beranda dan layanan

- [ ] Optimalkan dashboard customer untuk ponsel: paket aktif, status tagihan, riwayat pembayaran, dan metode pembayaran.
- [ ] Gunakan loading, empty state, retry, serta error state yang jelas.
- [ ] Integrasikan mulai langganan melalui endpoint customer backend.
- [ ] Integrasikan pembatalan langganan dengan konfirmasi sebelum mengirim permintaan.
- [ ] Tampilkan tanggal mulai, tanggal jatuh tempo, paket, dan status langganan secara mudah dibaca.

### 5. Pembayaran

- [ ] Sajikan tagihan berjalan dan status pembayaran pada tampilan ponsel.
- [ ] Tampilkan jendela pembayaran H-7 sampai H+3 berdasarkan tanggal yang dikirim backend.
- [ ] Pertahankan alur pemilihan metode dan upload bukti pembayaran.
- [ ] Tampilkan status menunggu, disetujui, atau ditolak beserta alasan penolakan.
- [ ] Pastikan riwayat pembayaran tetap dapat dibuka sebagai detail pada layar sempit.
- [ ] Jangan mengantre atau menyimpan bukti pembayaran untuk upload otomatis saat offline.

### 6. PWA dan offline

- [ ] Lengkapi ikon PWA dengan ukuran dan varian yang sesuai untuk Android dan iOS.
- [ ] Tambahkan service worker dan strategi cache untuk aset statis aplikasi.
- [ ] Jangan cache API privat, token autentikasi, atau bukti pembayaran.
- [ ] Tampilkan fallback offline dengan tombol coba lagi setelah koneksi kembali.
- [ ] Tangani update service worker agar aplikasi memberi tahu pengguna ketika versi baru siap.
- [ ] Uji launch dari ikon aplikasi ke alur login dan halaman customer yang sesuai.

## Kriteria penerimaan

- Customer dapat login memakai nomor telepon dan diarahkan ke beranda customer.
- Admin dan karyawan masih dapat login melalui form yang sama sesuai aturan role dan memakai layout internal.
- Customer melihat navigasi bawah Beranda, Layanan, Pembayaran, dan Akun; customer tidak melihat sidebar.
- Pada viewport desktop, customer melihat layar informasi penggunaan ponsel tanpa konten aplikasi customer.
- API langganan customer menggunakan endpoint yang benar dan kegagalannya tidak disamarkan sebagai empty state.
- Customer dapat melihat paket/langganan, memulai atau membatalkan langganan, serta mengirim bukti pembayaran dalam jendela pembayaran yang ditetapkan backend.
- PWA dapat ditambahkan ke home screen pada Android Chrome dan iOS Safari dengan branding Netverse Fiber.
- Saat offline, aplikasi menjelaskan status koneksi; data privat dan file bukti tidak disimpan di cache service worker.
- Semua route dan endpoint tetap divalidasi backend berdasarkan role customer.

## Urutan pengerjaan

1. Selaraskan kontrak API dan route guard.
2. Buat layout customer, navigasi bawah, dan desktop gate.
3. Integrasikan halaman Beranda, Layanan, Pembayaran, dan Akun.
4. Lengkapi manifest, ikon, service worker, dan fallback offline.
5. Verifikasi pada viewport ponsel, desktop gate, Android PWA, dan iOS home screen.

