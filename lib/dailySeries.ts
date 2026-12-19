import { FX_PAIRS } from "@/lib/sources/forexSymbols";

const FX = new Set<string>(FX_PAIRS.map((p) => p.pair));

// flow_series tem linhas repetidas do mesmo dia (cotação parcial gravada com a hora da coleta).
// Fica uma por dia, e a variação é recalculada entre as que ficaram. No câmbio só vale a linha
// de meia-noite UTC em dia útil, que é a que o ingest-forex grava com o fechamento certo.
export function toDaily<T extends { symbol: string; date: Date; close: number; changePct: number | null }>(rows: T[]): T[] {
  const kept = new Map<string, T>();
  for (const r of [...rows].sort((a, b) => a.date.getTime() - b.date.getTime())) {
    const weekday = r.date.getUTCDay();
    if (FX.has(r.symbol) && (r.date.getTime() % 86_400_000 !== 0 || weekday === 0 || weekday === 6)) continue;
    kept.set(`${r.symbol}|${r.date.toISOString().slice(0, 10)}`, r);
  }
  const prev = new Map<string, number>();
  return [...kept.values()]
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .map((r) => {
      const before = prev.get(r.symbol);
      prev.set(r.symbol, r.close);
      return { ...r, changePct: before ? ((r.close - before) / before) * 100 : r.changePct };
    });
}
