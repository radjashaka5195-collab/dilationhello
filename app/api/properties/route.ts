import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  try {
    const properties = await prisma.property.findMany({
      orderBy: { created_at: "desc" },
    });
    return NextResponse.json(properties);
  } catch (err) {
    console.error("GET /api/properties error:", err);
    return NextResponse.json(
      { error: "Gagal mengambil data properties" },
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
    const body = (await request.json()) as {
      title?: string;
      location?: string;
      description?: string;
      image_url?: string;
      additional_images?: string[];
    };

    if (!body.title || !body.location || !body.image_url) {
      return NextResponse.json(
        { error: "Judul, lokasi, dan gambar utama wajib diisi" },
        { status: 400 }
      );
    }

    const property = await prisma.property.create({
      data: {
        title: body.title,
        location: body.location,
        description: body.description ?? "",
        image_url: body.image_url,
        additional_images: Array.isArray(body.additional_images)
          ? body.additional_images
          : [],
      },
    });

    return NextResponse.json(property, { status: 201 });
  } catch (err) {
    console.error("POST /api/properties error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan property" },
      { status: 500 }
    );
  }
}
