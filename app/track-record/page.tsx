import { getTrackRecordStats } from "@/lib/trackRecord";
import { db } from "@/lib/db/client";
import { ideaSnapshots } from "@/lib/db/schema";
import { desc } from "drizzle-orm";

export const revalidate = 300;

const CONVICTION_BADGE: Record<string, string> = {
  forte: "bg-red-600 text-white",
  mÃ©dio: "bg-yellow-500 text-black",
  fraco: "bg-blue-500 text-white",
};

const OUTCOME_STYLE = {
  acerto: "text-green-600 dark:text-green-400 font-semibold",
  erro: "text-red-600 dark:text-red-400 font-semibold",
};

function HitBar({ hits, total }: { hits: number; total: number }) {
  const pct = total > 0 ? (hits / total) * 100 : 0;
  return (
    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
      <div
        className={`h-full rounded-full ${pct >= 55 ? "bg-green-500" : pct >= 45 ? "bg-yellow-500" : "bg-red-500"}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export default async function TrackRecordPage() {
  let stats: Awaited<ReturnType<typeof getTrackRecordStats>> | null = null;
  let recent: (typeof ideaSnapshots.$inferSelect)[] = [];
  let error: string | null = null;

  try {
    [stats, recent] = await Promise.all([
      getTrackRecordStats(),
      db.select().from(ideaSnapshots).orderBy(desc(ideaSnapshots.createdAt)).limit(50),
    ]);
  } catch (e) {
    error = (e as Error).message;
  }

  const hitPct = stats?.hitRatePct ?? null;

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-2xl font-semibold text-black dark:text-zinc-50">Track Record â€” Ideias Fortes</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Cada semana, o Radar salva um snapshot das ideias de Forex com sinal definido. ApÃ³s 7 dias,
        compara a direÃ§Ã£o prevista com a variaÃ§Ã£o real do par â€” acerto ou erro. Quanto mais
        snapshots, mais confiÃ¡vel o nÃºmero.
      </p>

      {error && (
        <div className="mt-8 rounded border border-red-300 bg-red-50 p-4 text-sm text-red-900 dark:border-red-800 dark:bg-red-950 dark:text-red-200">
          Erro ao carregar: {error}
        </div>
      )}

      {stats && (
        <>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="text-xs text-zinc-500">Avaliados</div>
              <div className="text-2xl font-bold text-black dark:text-zinc-50">{stats.totalEvaluated}</div>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="text-xs text-zinc-500">Acertos</div>
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.hits}</div>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="text-xs text-zinc-500">Taxa de acerto</div>
              <div className={`text-2xl font-bold ${hitPct === null ? "text-zinc-400" : hitPct >= 55 ? "text-green-600 dark:text-green-400" : hitPct >= 45 ? "text-yellow-600 dark:text-yellow-400" : "text-red-600 dark:text-red-400"}`}>
                {hitPct !== null ? `${hitPct.toFixed(0)}%` : "â€”"}
              </div>
              {stats.totalEvaluated > 0 && <HitBar hits={stats.hits} total={stats.totalEvaluated} />}
            </div>
            <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="text-xs text-zinc-500">Pendentes</div>
              <div className="text-2xl font-bold text-zinc-600 dark:text-zinc-400">
                {recent.filter((r) => r.outcome === null).length}
              </div>
            </div>
          </div>

          {Object.keys(stats.byConviction).length > 0 && (
            <div className="mt-6">
              <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Por convicÃ§Ã£o</h2>
              <div className="mt-2 space-y-2">
                {(["forte", "mÃ©dio", "fraco"] as const).map((c) => {
                  const b = stats.byConviction[c];
                  if (!b) return null;
                  const pct = b.total > 0 ? (b.hits / b.total) * 100 : 0;
                  return (
                    <div key={c} className="flex items-center gap-3">
                      <span className={`w-14 rounded px-1.5 py-0.5 text-center text-[10px] font-semibold uppercase ${CONVICTION_BADGE[c]}`}>{c}</span>
                      <div className="flex-1">
                        <HitBar hits={b.hits} total={b.total} />
                      </div>
                      <span className="w-20 text-right text-sm text-zinc-600 dark:text-zinc-400">
                        {b.hits}/{b.total} ({pct.toFixed(0)}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {stats.totalEvaluated === 0 && (
            <div className="mt-6 rounded border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
              Nenhuma ideia avaliada ainda â€” o cron de track-record roda toda sexta e avalia snapshots com â‰¥7 dias.
              Os primeiros resultados aparecem na segunda semana de uso.
            </div>
          )}
        </>
      )}

      {recent.length > 0 && (
        <div className="mt-10">
          <h2 className="text-lg font-medium text-black dark:text-zinc-50">HistÃ³rico recente</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-200 text-left text-xs text-zinc-500 dark:border-zinc-700">
                  <th className="pb-2 pr-3">Par</th>
                  <th className="pb-2 pr-3">Sinal</th>
                  <th className="pb-2 pr-3">ConvicÃ§Ã£o</th>
                  <th className="pb-2 pr-3">Data</th>
                  <th className="pb-2 pr-3 text-right">Var. real</th>
                  <th className="pb-2 text-right">Resultado</th>
                </tr>
              </thead>
              <tbody className="text-zinc-700 dark:text-zinc-300">
                {recent.map((r) => (
                  <tr key={r.id} className="border-b border-zinc-100 dark:border-zinc-800">
                    <td className="py-2 pr-3 font-mono font-semibold">{r.pair}</td>
                    <td className="py-2 pr-3">{r.signal}</td>
                    <td className="py-2 pr-3">
                      <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${CONVICTION_BADGE[r.conviction] ?? ""}`}>
                        {r.conviction}
                      </span>
                    </td>
                    <td className="py-2 pr-3 text-xs text-zinc-500">
                      {r.createdAt.toLocaleDateString("pt-BR")}
                    </td>
                    <td className="py-2 pr-3 text-right">
                      {r.actualChangePct !== null ? `${r.actualChangePct >= 0 ? "+" : ""}${r.actualChangePct.toFixed(2)}%` : "â€”"}
                    </td>
                    <td className="py-2 text-right">
                      {r.outcome ? (
                        <span className={OUTCOME_STYLE[r.outcome as keyof typeof OUTCOME_STYLE]}>
                          {r.outcome === "acerto" ? "âœ“ acerto" : "âœ— erro"}
                        </span>
                      ) : (
                        <span className="text-xs text-zinc-400">aguardando</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-zinc-500">
            AvaliaÃ§Ã£o apÃ³s 7 dias â€” compara a direÃ§Ã£o prevista com a variaÃ§Ã£o acumulada do par.
            Acerto = par foi na direÃ§Ã£o apontada (alta ou queda), independente da magnitude.
          </p>
        </div>
      )}
    </div>
  );
}

