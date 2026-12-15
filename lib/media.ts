import { prisma } from "@/lib/prisma";

export function extractMediaId(url: string | null | undefined): string | null {
  if (!url) return null;
  const match = url.match(/^\/api\/media\/([a-zA-Z0-9_-]+)$/);
  return match ? match[1] : null;
}

export async function cleanupMediaUrls(urls: Array<string | null | undefined>) {
  const ids = urls
    .map(extractMediaId)
    .filter((id): id is string => Boolean(id));
  if (ids.length === 0) return;

  await prisma.media.deleteMany({
    where: { id: { in: ids } },
  });
}
