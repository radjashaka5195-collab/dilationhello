import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const media = await prisma.media.findUnique({
      where: { id },
    });

    if (!media) {
      return new NextResponse("Not Found", { status: 404 });
    }

    const bytes = new Uint8Array(media.data);
    const etag = `"${media.id}-${bytes.byteLength}"`;

    if (request.headers.get("if-none-match") === etag) {
      return new NextResponse(null, {
        status: 304,
        headers: {
          ETag: etag,
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }

    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": media.mime_type,
        "Content-Length": String(bytes.byteLength),
        ETag: etag,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (err) {
    console.error("GET /api/media/[id] error:", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
