# FitLife.id Demo Dataset & Seed Guide

Dataset demo berada di [demo-dataset.json](./data/demo-dataset.json) dan dijalankan oleh [seed.ts](./seed.ts).

## Ringkasan Dataset

- `menus`: 25 resep makanan sehat Indonesia
- `artikels`: 10 artikel nutrisi & kesehatan
- `lokasi_olahraga`: 5 lokasi fasilitas olahraga Indonesia
- Total: **40 record** (`accounts`, `master_makanan`, dan `scan_makanan` tidak disentuh)

## Prasyarat

- `DATABASE_URL` sudah terisi di `.env` (PostgreSQL).
- Minimal 1 akun (diutamakan `role = 'admin'`) sudah ada di tabel `accounts` untuk foreign key `lokasi_olahraga.user_id`.

## Menjalankan Seed (Idempoten)

```bash
./node_modules/.bin/tsx prisma/seed.ts
```

Script berjalan dalam satu transaksi (`prisma.$transaction`), menghapus record hanya jika `slug` (untuk `menus`/`artikels`) atau `name` (untuk `lokasi_olahraga`) sudah ada, dan tidak pernah menghapus seluruh tabel.

## Sumber Gambar

Seluruh URL gambar berasal dari Unsplash (`images.unsplash.com`, lisensi bebas pakai sesuai Unsplash License) dan sudah terdaftar pada `images.remotePatterns` di `next.config.ts`.
