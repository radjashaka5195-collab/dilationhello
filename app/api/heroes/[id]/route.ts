import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { cleanupMediaUrls } from "@/lib/media";
import { parseNumericId } from "@/lib/api";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const numericId = parseNumericId(id);
    if (!numericId) {
      return NextResponse.json({ error: "Invalid hero ID" }, { status: 400 });
    }

    const body = (await request.json()) as { image_url?: string };
    if (!body.image_url) {
      return NextResponse.json(
        { error: "Gambar utama wajib diisi" },
        { status: 400 }
      );
    }

    const hero = await prisma.hero.update({
      where: { id: numericId },
      data: { image_url: body.image_url },
    });

    return NextResponse.json(hero);
  } catch (err) {
    console.error("PUT /api/heroes/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui banner" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId)) {
      return NextResponse.json({ error: "Invalid hero ID" }, { status: 400 });
    }

    const existing = await prisma.hero.findUnique({
      where: { id: numericId },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Banner tidak ditemukan" },
        { status: 404 }
      );
    }

    await prisma.hero.delete({ where: { id: numericId } });
    await cleanupMediaUrls([existing.image_url]);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/heroes/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus banner" },
      { status: 500 }
    );
  }
}
