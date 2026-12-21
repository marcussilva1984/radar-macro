import "server-only";
import { db } from "@/lib/db/client";
import { flowSeries, ideaSnapshots } from "@/lib/db/schema";
import { and, eq, isNull, lte, desc } from "drizzle-orm";
import { toDaily } from "@/lib/dailySeries";
import { getForexBoard } from "@/lib/forex";

const EVAL_AFTER_DAYS = 7;

// Guarda um snapshot de cada par com sinal definido (não "estabilização"), pra depois checar
// se a direção realmente se confirmou — só assim a heurística vira histórico, não achismo.
export async function snapshotIdeas(): Promise<number> {
  const { signals, ideas } = await getForexBoard();
  const convictionByPair = new Map(ideas.map((i) => [i.pairs[0], i.conviction]));

  const rows = signals
    .filter((s) => s.signal !== "estabilização" && s.changePct !== null)
    .map((s) => ({
      pair: s.pair,
      signal: s.signal,
      conviction: convictionByPair.get(s.pair) ?? "fraco",
      score: s.score,
      // close "atual" reconstruído a partir do último changePct não está disponível aqui;
      // usamos o próprio changePct acumulado como base 100 (índice), simples e suficiente
      // pra medir variação percentual entre snapshot e avaliação.
      closeAtSnapshot: 100 * (1 + (s.changePct ?? 0) / 100),
    }));

  if (rows.length === 0) return 0;
  await db.insert(ideaSnapshots).values(rows);
  return rows.length;
}

// Avalia snapshots com >= 7 dias: variação do par entre o fechamento do snapshot e o de 7 dias
// depois, comparada com a direção prevista.
export async function evaluateIdeas(): Promise<number> {
  const cutoff = new Date(Date.now() - EVAL_AFTER_DAYS * 24 * 60 * 60 * 1000);
  const pending = await db
    .select()
    .from(ideaSnapshots)
    .where(and(isNull(ideaSnapshots.evaluatedAt), lte(ideaSnapshots.createdAt, cutoff)));

  let evaluated = 0;
  for (const snap of pending) {
    const stored = await db
      .select()
      .from(flowSeries)
      .where(eq(flowSeries.symbol, snap.pair))
      .orderBy(desc(flowSeries.date))
      .limit(60); // sobra pra repetidas e fins de semana, que o toDaily descarta
    const daily = toDaily(stored);

    // Variação do fechamento do dia do snapshot até o fechamento de 7 dias depois (último dia útil
    // até essa data). Se ainda não há fechamento novo depois do snapshot, avalia na próxima rodada.
    const dayMs = 24 * 60 * 60 * 1000;
    const day0 = Math.floor(snap.createdAt.getTime() / dayMs) * dayMs;
    const lastUpTo = (limit: number) => daily.filter((r) => r.date.getTime() <= limit).at(-1);
    const start = lastUpTo(day0);
    const end = lastUpTo(day0 + EVAL_AFTER_DAYS * dayMs);
    if (!start || !end || end.date.getTime() <= start.date.getTime()) continue;

    const actualChangePct = ((end.close - start.close) / start.close) * 100;
    const outcome =
      (snap.signal === "alta" && actualChangePct > 0) || (snap.signal === "queda" && actualChangePct < 0)
        ? "acerto"
        : "erro";

    await db
      .update(ideaSnapshots)
      .set({ outcome, actualChangePct, evaluatedAt: new Date() })
      .where(eq(ideaSnapshots.id, snap.id));
    evaluated++;
  }
  return evaluated;
}

export interface TrackRecordStats {
  totalEvaluated: number;
  hits: number;
  hitRatePct: number | null;
  byConviction: Record<string, { total: number; hits: number }>;
}

export async function getTrackRecordStats(): Promise<TrackRecordStats> {
  const rows = await db
    .select({ outcome: ideaSnapshots.outcome, conviction: ideaSnapshots.conviction })
    .from(ideaSnapshots);
  return computeStats(rows);
}

function computeStats(rows: Array<{ outcome: string | null; conviction: string }>): TrackRecordStats {
  const done = rows.filter((r) => r.outcome !== null);
  const hits = done.filter((r) => r.outcome === "acerto").length;
  const byConviction: Record<string, { total: number; hits: number }> = {};
  for (const r of done) {
    const b = byConviction[r.conviction] ?? { total: 0, hits: 0 };
    b.total++;
    if (r.outcome === "acerto") b.hits++;
    byConviction[r.conviction] = b;
  }
  return {
    totalEvaluated: done.length,
    hits,
    hitRatePct: done.length > 0 ? (hits / done.length) * 100 : null,
    byConviction,
  };
}
