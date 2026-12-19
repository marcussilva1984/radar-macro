// Quanto o preço ainda precisa andar (em %) até o alvo. 0 = já chegou. null = sem preço, ou
// alerta por variação (criado no Terminal), que não tem preço-alvo fixo.
export function distancePct(direction: string, target: number, current: number | null | undefined): number | null {
  if (!current || (direction !== "above" && direction !== "below")) return null;
  const gap = direction === "above" ? target - current : current - target;
  return Math.max(0, (gap / current) * 100);
}

export function fmtUsd(n: number): string {
  const digits = n >= 1000 ? [0, 0] : n >= 1 ? [2, 4] : [2, 6];
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: digits[0], maximumFractionDigits: digits[1] });
}

export function alertRule(direction: string, target: number): string {
  if (direction === "above") return `acima de ${fmtUsd(target)}`;
  if (direction === "below") return `abaixo de ${fmtUsd(target)}`;
  if (direction === "rise_pct") return `subir ${target}% no dia`;
  if (direction === "drop_pct") return `cair ${target}% no dia`;
  return `a cada ${fmtUsd(target)}`;
}

// Barra cheia = no alvo; vazia = 50% ou mais de distância.
export function proximityWidth(dist: number): number {
  return Math.max(2, 100 - Math.min(dist, 50) * 2);
}
