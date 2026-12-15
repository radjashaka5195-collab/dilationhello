import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  try {
    const heroes = await prisma.hero.findMany({
      orderBy: { created_at: "desc" },
    });
    return NextResponse.json(heroes);
  } catch (err) {
    console.error("GET /api/heroes error:", err);
    return NextResponse.json(
      { error: "Gagal mengambil data banner" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { image_url?: string };
    if (!body.image_url) {
      return NextResponse.json(
        { error: "Gambar utama wajib diisi" },
        { status: 400 }
      );
    }

    const hero = await prisma.hero.create({
      data: { image_url: body.image_url },
    });

    return NextResponse.json(hero, { status: 201 });
  } catch (err) {
    console.error("POST /api/heroes error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan banner" },
      { status: 500 }
    );
  }
}
