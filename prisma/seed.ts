import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, TargetStatus } from "../generated/prisma/client";

type DemoMenu = {
  nama_menu: string;
  slug: string;
  deskripsi: string;
  kalori: number;
  target_status: TargetStatus;
  waktu_memasak: number;
  biaya_per_porsi: number | null;
  dibaca: number;
  gambar: string;
};

type DemoArtikel = {
  judul: string;
  slug: string;
  kategori: string;
  penulis: string;
  isi: string;
  gambar: string;
  is_featured: boolean;
  dibaca: number;
};

type DemoLokasi = {
  name: string;
  category: string;
  address: string;
  latitude: number;
  longitude: number;
};

type DemoDataset = {
  menus: DemoMenu[];
  artikels: DemoArtikel[];
  lokasi_olahraga: DemoLokasi[];
};

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

function loadDataset(): DemoDataset {
  const filePath = path.join(process.cwd(), "prisma", "data", "demo-dataset.json");
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as DemoDataset;
}

async function main() {
  const dataset = loadDataset();
  console.log("Mulai seeding demo dataset FitLife.id...\n");

  const adminAcc =
    (await prisma.account.findFirst({ where: { role: "admin" } })) ||
    (await prisma.account.findFirst());

  if (!adminAcc) {
    throw new Error(
      "Tidak ditemukan akun admin/user di tabel accounts untuk relasi lokasi_olahraga.",
    );
  }

  await prisma.$transaction(
    async (tx) => {
      // ── Seed Menu (25 resep; hapus jika slug sama, tanpa menghapus data lain) ──
      const menuSlugs = dataset.menus.map((m) => m.slug);
      await tx.menu.deleteMany({ where: { slug: { in: menuSlugs } } });
      for (const menu of dataset.menus) {
        await tx.menu.create({ data: menu });
      }
      console.log(`Menu: ${dataset.menus.length} record berhasil di-seed.`);

      // ── Seed Artikel (10 artikel; hapus jika slug sama, tanpa menghapus data lain) ──
      const artikelSlugs = dataset.artikels.map((a) => a.slug);
      await tx.artikel.deleteMany({ where: { slug: { in: artikelSlugs } } });
      for (const artikel of dataset.artikels) {
        await tx.artikel.create({ data: artikel });
      }
      console.log(`Artikel: ${dataset.artikels.length} record berhasil di-seed.`);

      // ── Seed Lokasi Olahraga (5 lokasi; hapus jika nama sama agar idempoten) ──
      const lokasiNames = dataset.lokasi_olahraga.map((l) => l.name);
      await tx.lokasiOlahraga.deleteMany({
        where: { name: { in: lokasiNames } },
      });
      for (const lok of dataset.lokasi_olahraga) {
        await tx.lokasiOlahraga.create({
          data: {
            ...lok,
            user_id: adminAcc.id,
          },
        });
      }
      console.log(
        `Lokasi Olahraga: ${dataset.lokasi_olahraga.length} record berhasil di-seed.`,
      );
    },
    { timeout: 60000 },
  );

  const total =
    dataset.menus.length +
    dataset.artikels.length +
    dataset.lokasi_olahraga.length;
  console.log(`\nSeeding selesai. Total diproses: ${total} record.`);
}

main()
  .catch((e) => {
    console.error("Seeding gagal:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
