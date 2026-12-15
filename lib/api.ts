export function parseNumericId(raw: string): number | null {
  const numericId = Number(raw);
  return Number.isInteger(numericId) && numericId > 0 ? numericId : null;
}
