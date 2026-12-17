import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

// Muat .env secara otomatis jika variabel belum ada di environment
function loadEnvFile() {
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadEnvFile();

const prisma = new PrismaClient();

// Format hash sama persis dengan lib/auth.ts
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

const seedHeroes = [
  {
    image_url:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80",
  },
  {
    image_url:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=80",
  },
  {
    image_url:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=80",
  },
];

const seedProjects = [
  {
    title: "Kemang Tropical Modern Residence",
    description:
      "Hunian tropis modern 2 lantai di Jakarta Selatan dengan permainan roster beton, bukaan kaca lebar untuk pencahayaan alami, dan taman tengah yang menyatukan ruang keluarga dengan area outdoor.",
    image_url:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
    additional_images: [
      "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    title: "Pondok Indah Courtyard House",
    description:
      "Perancangan arsitektur dan konstruksi penuh rumah tinggal bergaya kontemporer dengan konsep courtyard privat, kolam renang lap pool, serta material kayu ulin dan batu alam lokal.",
    image_url:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
    additional_images: [
      "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600573472550-8090b5e0745e?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    title: "Senopati Minimalist Coffee & Studio",
    description:
      "Renovasi ruang komersial menjadi coffee shop dan studio kreatif berkonsep minimalis industrial dengan sentuhan beton ekspos, pencahayaan hangat, dan furnitur custom.",
    image_url:
      "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80",
    additional_images: [
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    title: "Bintaro Japandi Townhouse",
    description:
      "Desain dan bangun rumah townhouse kompak dengan gaya Japandi yang menonjolkan efisiensi ruang, palet warna hangat, serta ventilasi silang optimal.",
    image_url:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
    additional_images: [
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    title: "Canggu Cliffside Villa",
    description:
      "Villa liburan privat dengan struktur terbuka, atap datar minimalis, dan integrasi lanskap tropis yang memaksimalkan sirkulasi udara dan view kolam renang.",
    image_url:
      "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80",
    additional_images: [
      "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    title: "SCBD Boutique Office Renovation",
    description:
      "Pekerjaan interior fit-out kantor butik seluas 280 m2 dengan area kerja kolaboratif, ruang meeting kedap suara, dan pantry modern beraksen kayu oak.",
    image_url:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80",
    additional_images: [
      "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=80",
    ],
  },
];

const seedProperties = [
  {
    title: "Joyo Agung Tropical Cluster",
    location: "Tlogomas, Malang",
    description:
      "Kawasan hunian eksklusif berkonsep tropis modern dengan tata ruang efisien, pencahayaan alami maksimal, serta akses strategis dekat pusat pendidikan dan bisnis Malang.",
    image_url:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
    additional_images: [
      "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    title: "Batu Highland Courtyard",
    location: "Kota Batu, Jawa Timur",
    description:
      "Pengembangan villa dan hunian pegunungan dengan material batu alam lokal, bukaan panorama pegunungan, dan desain courtyard privat.",
    image_url:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
    additional_images: [
      "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600573472550-8090b5e0745e?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    title: "Araya Japandi Residence",
    location: "Blimbing, Malang",
    description:
      "Properti siap huni bergaya Japandi minimalis dengan sirkulasi udara silang, halaman belakang hijau, dan spesifikasi konstruksi standar Dilation.",
    image_url:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
    additional_images: [
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    title: "Uluwatu Cliffside Retreat",
    location: "Pecatu, Bali",
    description:
      "Pengembangan properti investasi villa resort dengan struktur terbuka, kolam renang privat, dan pengelolaan lanskap tropis.",
    image_url:
      "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80",
    additional_images: [
      "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
    ],
  },
];

async function main() {
  console.log("Memulai seed database...");

  // 1. Seed Admin User
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@dilation.id")
    .trim()
    .toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";

  const existingAdmin = await prisma.adminUser.findUnique({
    where: { email: adminEmail },
  });

  if (!existingAdmin) {
    await prisma.adminUser.create({
      data: {
        email: adminEmail,
        password_hash: hashPassword(adminPassword),
      },
    });
    console.log(`✔ Admin user dibuat: ${adminEmail}`);
  } else {
    console.log(`• Admin user sudah ada (skip): ${adminEmail}`);
  }

  // 2. Seed Heroes (hanya jika belum ada)
  const existingHeroesCount = await prisma.hero.count();
  if (existingHeroesCount === 0) {
    await prisma.hero.createMany({ data: seedHeroes });
    console.log(`✔ ${seedHeroes.length} hero banner berhasil ditambahkan.`);
  } else {
    console.log(`• Heroes sudah berisi ${existingHeroesCount} data (skip).`);
  }

  // 3. Seed Projects (cek per judul agar idempotent)
  let addedProjects = 0;
  for (const project of seedProjects) {
    const exists = await prisma.project.findFirst({
      where: { title: project.title },
    });
    if (!exists) {
      await prisma.project.create({ data: project });
      addedProjects += 1;
    }
  }
  console.log(
    `✔ Projects selesai: ${addedProjects} baru ditambahkan (${seedProjects.length - addedProjects} sudah ada).`
  );

  // 4. Seed Properties (cek per judul agar idempotent)
  let addedProperties = 0;
  for (const property of seedProperties) {
    const exists = await prisma.property.findFirst({
      where: { title: property.title },
    });
    if (!exists) {
      await prisma.property.create({ data: property });
      addedProperties += 1;
    }
  }
  console.log(
    `✔ Properties selesai: ${addedProperties} baru ditambahkan (${seedProperties.length - addedProperties} sudah ada).`
  );

  console.log("Seed database selesai!");
}

main()
  .catch((err) => {
    console.error("Gagal menjalankan seed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
