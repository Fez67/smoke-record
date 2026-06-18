export const LIMIT_COLORS = ["#16a34a", "#84cc16", "#eab308", "#f97316", "#dc2626"] as const;

export function getLimitColor(count: number, limit: number) {
  if (count <= 0) return undefined;
  if (limit <= 0 || count >= limit) return LIMIT_COLORS[4];
  const ratio = count / limit;
  if (ratio < 0.35) return LIMIT_COLORS[0];
  if (ratio < 0.65) return LIMIT_COLORS[1];
  if (ratio < 0.85) return LIMIT_COLORS[2];
  return LIMIT_COLORS[3];
}
