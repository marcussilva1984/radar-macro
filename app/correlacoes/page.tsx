import { getCorrelationShifts, getCorrelationBreakHistory } from "@/lib/correlations";
import { FLOW_SYMBOLS } from "@/lib/sources/flowSymbols";

export const revalidate = 300;

const LABEL = Object.fromEntries(FLOW_SYMBOLS.map((s) => [s.symbol, s.label]));

// mesmo esquema de cor da aba Forex: forte = vermelho, mÃ©dio = amarelo, fraco = azul.
const CONVICTION_STYLE: Record<string, string> = {
  forte: "border-red-300 bg-red-50 dark:border-red-900 dark:bg-red-950",
  mÃ©dio: "border-yellow-300 bg-yellow-50 dark:border-yellow-900 dark:bg-yellow-950",
  fraco: "border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950",
};
const CONVICTION_BADGE: Record<string, string> = {
  forte: "bg-red-600 text-white",
  mÃ©dio: "bg-yellow-500 text-black",
  fraco: "bg-blue-500 text-white",
};
const CONVICTION_TEXT: Record<string, string> = {
  forte: "text-red-900 dark:text-red-200",
  mÃ©dio: "text-yellow-900 dark:text-yellow-200",
  fraco: "text-blue-900 dark:text-blue-200",
};

function convictionOf(shift: number | null): "forte" | "mÃ©dio" | "fraco" {
  if (shift === null) return "fraco";
  if (shift > 0.4) return "forte";
  if (shift > 0.2) return "mÃ©dio";
  return "fraco";
}

function corrDescription(v: number | null): string {
  if (v === null) return "sem dado";
  const abs = Math.abs(v);
  const strength = abs > 0.6 ? "forte" : abs > 0.3 ? "moderada" : "fraca";
  const direction = v >= 0 ? "positiva (andam juntos)" : "negativa (andam opostos)";
  return `${strength} ${direction}`;
}

function buildIdeaText(a: string, b: string, corr7d: number | null, corr30d: number | null, shift: number | null): string {
  if (shift === null || corr7d === null || corr30d === null) {
    return "HistÃ³rico insuficiente pra comparar 7d vs 30d ainda.";
  }
  if (shift <= 0.2) {
    return `RelaÃ§Ã£o estÃ¡vel: ${a} e ${b} continuam se comportando como historicamente (correlaÃ§Ã£o 30d ${corrDescription(corr30d)}). Nada de novo pra atenÃ§Ã£o aqui.`;
  }
  const changedTo = corr7d >= 0 ? "positiva (andando juntos)" : "negativa (andando opostos)";
  return `Na Ãºltima semana, ${a} e ${b} passaram a andar de forma ${changedTo}, diferente do padrÃ£o de 30 dias (${corrDescription(corr30d)}). Isso costuma indicar que uma narrativa nova estÃ¡ dominando o mercado â€” vale checar o que mudou (fala de banco central, dado macro, evento geopolÃ­tico) antes de assumir que Ã© sÃ³ ruÃ­do.`;
}

export default async function CorrelacoesPage() {
  let shifts: Awaited<ReturnType<typeof getCorrelationShifts>> = [];
  let history: Awaited<ReturnType<typeof getCorrelationBreakHistory>> = [];
  let error: string | null = null;
  try {
    [shifts, history] = await Promise.all([getCorrelationShifts(), getCorrelationBreakHistory()]);
  } catch (e) {
    error = (e as Error).message;
  }

  const order = { forte: 0, mÃ©dio: 1, fraco: 2 };
  const sorted = [...shifts].sort((x, y) => order[convictionOf(x.shift)] - order[convictionOf(y.shift)]);

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-2xl font-semibold text-black dark:text-zinc-50">
        CorrelaÃ§Ã£o entre classes de ativo
      </h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Como cada par de ativos anda junto (ou opostos) nos Ãºltimos 7 dias comparado com os
        Ãºltimos 30. Quando os dois nÃºmeros divergem muito, a relaÃ§Ã£o &quot;de sempre&quot; entre
        essas duas classes mudou nesta semana â€” isso costuma indicar uma narrativa nova no
        mercado, nÃ£o sÃ³ ruÃ­do.
      </p>
      <p className="mt-1 text-xs text-zinc-500">
        ConvicÃ§Ã£o da quebra: <span className="font-medium text-red-600 dark:text-red-400">forte</span> Â·{" "}
        <span className="font-medium text-yellow-600 dark:text-yellow-500">mÃ©dio</span> Â·{" "}
        <span className="font-medium text-blue-600 dark:text-blue-400">fraco (estÃ¡vel)</span>.
      </p>

      {error && (
        <div className="mt-8 rounded border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200">
          {error}
        </div>
      )}

      {!error && (
        <ul className="mt-6 space-y-3">
          {sorted.map((s) => {
            const conviction = convictionOf(s.shift);
            return (
              <li
                key={`${s.a}-${s.b}`}
                className={`rounded-lg border p-4 ${CONVICTION_STYLE[conviction]}`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${CONVICTION_BADGE[conviction]}`}
                  >
                    {conviction}
                  </span>
                  <span className={`font-medium ${CONVICTION_TEXT[conviction]}`}>
                    {LABEL[s.a]} Ã— {LABEL[s.b]}
                  </span>
                </div>
                <div className="mt-2 flex gap-4 text-sm">
                  <span className={CONVICTION_TEXT[conviction]}>7d: {s.corr7d?.toFixed(2) ?? "â€”"}</span>
                  <span className={`opacity-70 ${CONVICTION_TEXT[conviction]}`}>
                    30d: {s.corr30d?.toFixed(2) ?? "â€”"}
                  </span>
                </div>
                <p className={`mt-2 text-sm opacity-90 ${CONVICTION_TEXT[conviction]}`}>
                  {buildIdeaText(LABEL[s.a], LABEL[s.b], s.corr7d, s.corr30d, s.shift)}
                </p>
              </li>
            );
          })}
          {shifts.length === 0 && (
            <p className="mt-4 text-sm text-zinc-500">
              Sem dados suficientes ainda â€” precisa de histÃ³rico de fluxo acumulado (rode o cron
              de ingest-flows por alguns dias).
            </p>
          )}
        </ul>
      )}

      {history.length > 0 && (
        <div className="mt-12">
          <h2 className="text-lg font-medium text-black dark:text-zinc-50">HistÃ³rico de quebras por semana</h2>
          <p className="mt-1 text-xs text-zinc-500">Top-5 pares com maior quebra salvo toda sexta.</p>
          <div className="mt-4 space-y-6">
            {history.map((week) => (
              <div key={week.weekStart.toISOString()}>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400">
                  Semana de {week.weekStart.toLocaleDateString("pt-BR")}
                </h3>
                <table className="w-full text-sm">
                  <tbody>
                    {week.breaks.map((b, i) => (
                      <tr key={i} className="border-b border-zinc-100 dark:border-zinc-800">
                        <td className="py-1.5 pr-4 font-medium text-zinc-800 dark:text-zinc-200">
                          {LABEL[b.pairA] ?? b.pairA} Ã— {LABEL[b.pairB] ?? b.pairB}
                        </td>
                        <td className="py-1.5 pr-3 text-zinc-500">7d: {b.corr7d?.toFixed(2) ?? "â€”"}</td>
                        <td className="py-1.5 pr-3 text-zinc-500">30d: {b.corr30d?.toFixed(2) ?? "â€”"}</td>
                        <td className={`py-1.5 font-semibold ${(b.shift ?? 0) > 0.4 ? "text-red-600 dark:text-red-400" : (b.shift ?? 0) > 0.2 ? "text-yellow-600 dark:text-yellow-400" : "text-zinc-500"}`}>
                          Î” {b.shift?.toFixed(2) ?? "â€”"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

