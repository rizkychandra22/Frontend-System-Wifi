# Sistem WiFi & Presensi — Frontend React

Single-page dashboard untuk sistem pembayaran WiFi dan presensi karyawan. Dibangun dengan React, TypeScript, Vite, React Router, dan TanStack Query. Project memiliki skrip Turbo untuk orkestrasi build/lint; server development tetap dijalankan langsung dengan Vite.

## Persyaratan

- Node.js `^20.19.0` atau `>=22.12.0` (batas engine Vite pada dependency yang terkunci).
- npm. Versi package manager yang dicantumkan di `package.json`: npm `12.2.1`.
- Backend Go berjalan dan dapat dijangkau browser.

Jalankan perintah dari folder `React-Frontend`.

## Konfigurasi API

Buat file `.env` lokal (jangan commit) dengan tiga base URL berikut. Setiap URL harus menyertakan prefix `/api`, karena client menambahkan path endpoint seperti `/auth/login`.

```dotenv
VITE_API_URL_LOCAL=http://localhost:8080/api
VITE_API_URL_DEV=https://alamat-backend-development.example/api
VITE_API_URL=https://alamat-backend-production.example/api
```

Frontend memilih URL lokal ketika hostname browser `localhost` atau `127.0.0.1`, URL development untuk domain `.vercel.app` atau `.pages.dev`, dan URL produksi untuk hostname lainnya. Nilai `VITE_*` dimasukkan ke bundle browser saat build; jangan gunakan variabel ini untuk menyimpan secret.

## Install dependency

```powershell
npm ci
```

`npm ci` menggunakan `package-lock.json` agar versi dependency konsisten.

## Development

Perintah development sama untuk mode Turbo maupun non-Turbo, karena script `dev` menjalankan Vite secara langsung:

```powershell
npm run dev
```

Buka URL yang dicetak Vite, biasanya `http://localhost:5173`. Pastikan backend Go tersedia pada `VITE_API_URL_LOCAL`.

## Typecheck & Build

```powershell
npm run typecheck
npm run build
npm run build:vite
```

## Preview hasil build

```powershell
npm run preview
npm run preview -- --host 0.0.0.0
```

## Lint

```powershell
npm run lint
npm run lint:task
```

Hosting produksi harus mengirim fallback route SPA ke `index.html` untuk URL React Router. `vercel.json` sudah mengatur rewrite tersebut untuk deployment Vercel.
