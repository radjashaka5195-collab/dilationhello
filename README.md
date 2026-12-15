# Dilation Design & Build

Website company profile, portofolio proyek, dan admin dashboard untuk **Dilation Design & Build** (*Architectural Design & Contractor*).

## Tech Stack
- **Framework:** Next.js 16 (App Router, TypeScript, Tailwind CSS v4)
- **ORM & Database:** Prisma + MySQL (Docker untuk lokal, Railway untuk production)
- **Media Storage:** Disimpan di tabel `media` MySQL via `/api/upload` dan `/api/media/[id]` (kompatibel dengan Vercel serverless tanpa storage eksternal)
- **Auth:** Session cookie terenkripsi (HMAC-SHA256)

## Menjalankan Secara Lokal (Docker MySQL)

1. Salin environment template:
   ```bash
   cp .env.example .env
   ```
2. Jalankan container MySQL:
   ```bash
   docker compose up -d
   ```
3. Sinkronkan schema Prisma ke MySQL:
   ```bash
   npx prisma db push
   ```
4. Jalankan development server:
   ```bash
   npm run dev
   ```
5. Buka `http://localhost:3000`. Halaman login admin tersedia di `/masuk-admin`.

## Deploy ke Railway (MySQL) + Vercel (Web)

1. Buat service **MySQL** di Railway dan salin connection string-nya (`DATABASE_URL`).
2. Push schema ke database Railway dari lokal:
   ```bash
   DATABASE_URL="mysql://..." npx prisma db push
   ```
3. Import repository ke **Vercel** dan atur Environment Variables berikut:
   - `DATABASE_URL` — URL MySQL dari Railway
   - `AUTH_SECRET` — String acak panjang (minimal 32 karakter)
   - `ADMIN_EMAIL` — Email admin untuk login `/masuk-admin`
   - `ADMIN_PASSWORD` — Password admin
