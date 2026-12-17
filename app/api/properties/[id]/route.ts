import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { cleanupMediaUrls } from "@/lib/media";
import { parseNumericId } from "@/lib/api";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const numericId = parseNumericId(id);
    if (!numericId) {
      return NextResponse.json(
        { error: "Invalid property ID" },
        { status: 400 }
      );
    }

    const property = await prisma.property.findUnique({
      where: { id: numericId },
    });

    if (!property) {
      return NextResponse.json(
        { error: "Property tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json(property);
  } catch (err) {
    console.error("GET /api/properties/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal mengambil detail property" },
      { status: 500 }
    );
  }
}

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
      return NextResponse.json(
        { error: "Invalid property ID" },
        { status: 400 }
      );
    }

    const body = (await request.json()) as {
      title?: string;
      location?: string;
      description?: string;
      image_url?: string;
      additional_images?: string[];
    };

    const property = await prisma.property.update({
      where: { id: numericId },
      data: {
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.location !== undefined ? { location: body.location } : {}),
        ...(body.description !== undefined
          ? { description: body.description }
          : {}),
        ...(body.image_url !== undefined ? { image_url: body.image_url } : {}),
        ...(body.additional_images !== undefined
          ? { additional_images: body.additional_images }
          : {}),
      },
    });

    return NextResponse.json(property);
  } catch (err) {
    console.error("PUT /api/properties/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui property" },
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
    const numericId = parseNumericId(id);
    if (!numericId) {
      return NextResponse.json(
        { error: "Invalid property ID" },
        { status: 400 }
      );
    }

    const existing = await prisma.property.findUnique({
      where: { id: numericId },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Property tidak ditemukan" },
        { status: 404 }
      );
    }

    await prisma.property.delete({ where: { id: numericId } });

    const extraUrls = Array.isArray(existing.additional_images)
      ? (existing.additional_images as string[])
      : [];
    await cleanupMediaUrls([existing.image_url, ...extraUrls]);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/properties/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus property" },
      { status: 500 }
    );
  }
}
