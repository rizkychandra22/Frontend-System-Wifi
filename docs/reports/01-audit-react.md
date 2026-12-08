# Laporan Audit 01 — Frontend React

**Ruang lingkup:** `React-Frontend` (React, TypeScript, Vite, React Router, Axios), diperiksa secara statis pada 9 Desember 2026. Audit tidak mengubah kode dan tidak menjalankan build atau tes.

## Ringkasan

Temuan frontend terutama berkaitan dengan ketergantungan keamanan pada nilai yang dikuasai browser dan retry operasi yang mengubah data. Otorisasi tetap harus ditegakkan di backend; guard route React hanya mengatur tampilan.

## Temuan

### 1. Sedang — `device_id` berasal dari localStorage dan dapat diganti pengguna

**Lokasi:** [auth-utils.ts](../../src/lib/auth-utils.ts#L34), [auth.ts](../../src/lib/api/auth.ts#L21)

Frontend membuat ID perangkat dengan `crypto.randomUUID()`, menyimpannya di `localStorage`, lalu mengirimkannya pada login. Pengguna dapat menghapus atau mengubah nilai ini dari browser. Ini bukan identitas perangkat yang dapat dipercaya.

**Dampak:** pembatasan perangkat karyawan di backend dapat dilewati dengan mengganti/menghapus ID browser, terutama karena login karyawan saat ini tidak meminta password atau faktor verifikasi lain. Temuan autentikasi utama dicatat di audit backend.

**Saran:** jangan perlakukan ID buatan browser sebagai faktor autentikasi. Verifikasi pengguna saat login dan saat mendaftarkan perangkat baru; gunakan device ID hanya sebagai sinyal tambahan.

### 2. Sedang — retry timeout dapat mengirim ulang operasi tulis

**Lokasi:** [api-client.ts](../../src/lib/api-client.ts#L45)

Axios Retry mengulang request ketika terjadi `ECONNABORTED` tanpa membedakan method HTTP. Jika POST sudah diproses server tetapi respons melewati batas timeout 10 detik, frontend dapat mengirim POST yang sama kembali. Endpoint seperti pencatatan lembur atau tunjangan tidak semuanya memiliki mekanisme idempotensi.

**Dampak:** data ganda dapat tercatat, atau pengguna mendapat error/retry meski operasi pertama sebenarnya berhasil.

**Saran:** jangan retry otomatis untuk POST/operasi non-idempotent tanpa idempotency key. Tampilkan status yang memungkinkan pengguna memeriksa hasil request pertama sebelum mengirim ulang.

### 3. Sedang — token autentikasi disimpan di localStorage

**Lokasi:** [auth-utils.ts](../../src/lib/auth-utils.ts#L28), [api-client.ts](../../src/lib/api-client.ts#L36)

JWT disimpan di `localStorage` dan ditambahkan ke header `Authorization` oleh interceptor. Script yang berjalan pada origin aplikasi dapat membaca token tersebut.

**Dampak:** jika terjadi XSS di aplikasi atau salah satu dependency, token dapat dicuri dan digunakan sampai kedaluwarsa.

**Saran:** pertimbangkan cookie `HttpOnly`, `Secure`, dan `SameSite` dengan strategi CSRF yang sesuai. Jika tetap memakai bearer token di browser, pertahankan kebijakan CSP yang ketat, minimalkan script pihak ketiga, dan pastikan masa berlaku serta rotasi token dibatasi.

## Batasan audit

Audit ini berfokus pada source frontend. Tidak dilakukan pengujian XSS, analisis deployment headers, atau verifikasi kontrak semua endpoint terhadap server aktif. Nilai `.env` dan kredensial tidak diperiksa atau dicantumkan.
