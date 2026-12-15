export const MAX_UPLOAD_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB (aman untuk Vercel & TiDB)

export function buildResponsiveSrcSet(
  url: string,
  widths: number[]
): string | undefined {
  if (!url.includes("images.unsplash.com")) return undefined;
  return widths
    .map((w) => {
      try {
        const parsed = new URL(url);
        parsed.searchParams.set("w", String(w));
        parsed.searchParams.set("q", w <= 800 ? "70" : "80");
        parsed.searchParams.set("auto", "format");
        return `${parsed.toString()} ${w}w`;
      } catch {
        return "";
      }
    })
    .filter(Boolean)
    .join(", ");
}
