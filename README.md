# Sistem WiFi & Presensi — Frontend React

Single-page dashboard untuk sistem pembayaran WiFi dan presensi karyawan. Dibangun dengan React, TypeScript, Vite, React Router, dan TanStack Query. Project memiliki skrip Turbo untuk orkestrasi build/lint; server development tetap dijalankan langsung dengan Vite.

## Persyaratan

- Node.js `^20.19.0` atau `>=22.12.0` (batas engine Vite pada dependency yang terkunci).
- npm. Versi package manager yang dicantumkan di `package.json`: npm `12.2.1`.
- Backend Go berjalan dan dapat dijangkau browser.

Jalankan perintah dari folder `React-Frontend`.

## Konfigurasi API

Gunakan satu nama variable `VITE_API_URL`; nilainya berbeda sesuai mode build. URL harus menyertakan prefix `/api`, karena client menambahkan path endpoint seperti `/auth/login`.

Untuk development lokal, isi `.env`:

```dotenv
VITE_API_URL=http://localhost:8081/api
```

Untuk build production dari komputer lokal dengan Wrangler, buat `.env.production.local` (diabaikan Git) berisi URL API production:

```dotenv
VITE_API_URL=https://api.rizkychandra.dev/api
```

Vite otomatis memakai nilai dari `.env` saat development dan `.env.production.local` saat `npm run build`. Jika Cloudflare Pages yang menjalankan build dari Git, atur `VITE_API_URL` di **Settings → Variables and Secrets → Production**. Nilai `VITE_*` dimasukkan ke bundle browser saat build; jangan gunakan variabel ini untuk menyimpan secret.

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

Buka URL yang dicetak Vite, biasanya `http://localhost:5173`. Pastikan backend Go tersedia pada URL di `VITE_API_URL` dalam `.env` lokal.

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
