import { getForexBoard } from "@/lib/forex";
import { POLICY_RATES_UPDATED_AT } from "@/lib/sources/policyRates";
import { getDxyQuote, getMainFxQuotes } from "@/lib/liveQuotes";
import Link from "next/link";
import { buildCarryIdeas } from "@/lib/carryTrades";
import { CarryTradesPanel } from "@/app/components/CarryTrades";

export const revalidate = 300;

const SIGNAL_STYLE: Record<string, string> = {
  alta: "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300",
  queda: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
  estabilizaÃ§Ã£o: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
};

// forte = vermelho (chama mais atenÃ§Ã£o), mÃ©dio = amarelo, fraco = azul/neutro.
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

function changeColor(v: number | null) {
  if (v === null) return "text-zinc-400";
  return v >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400";
}

function bar(score: number, max: number) {
  const pct = max === 0 ? 0 : Math.min(100, (Math.abs(score) / max) * 100);
  return (
    <div className="h-1.5 w-24 rounded bg-zinc-100 dark:bg-zinc-800">
      <div
        className={score >= 0 ? "h-1.5 rounded bg-green-500" : "h-1.5 rounded bg-red-500"}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export default async function ForexPage({
  searchParams,
}: {
  searchParams: Promise<{ n?: string }>;
}) {
  const { n } = await searchParams;
  const ideaCount = Math.min(30, Math.max(1, Number(n) || 10));

  let strength: Awaited<ReturnType<typeof getForexBoard>>["strength"] = [];
  let signals: Awaited<ReturnType<typeof getForexBoard>>["signals"] = [];
  let ideas: Awaited<ReturnType<typeof getForexBoard>>["ideas"] = [];
  let entradas: Awaited<ReturnType<typeof getForexBoard>>["entradas"] = [];
  let error: string | null = null;

  try {
    ({ strength, signals, ideas, entradas } = await getForexBoard());
  } catch (e) {
    error = (e as Error).message;
  }

  const [dxy, mainFx] = await Promise.all([getDxyQuote(), getMainFxQuotes()]);

  const maxStrength = Math.max(0.01, ...strength.map((s) => Math.abs(s.score)));
  const carryIdeas = buildCarryIdeas(signals);

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-2xl font-semibold text-black dark:text-zinc-50">Forex</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Dados reais via Yahoo Finance (sem chave de API). â†’{" "}
        <Link href="/forex/carteira" className="text-amber-600 hover:underline dark:text-amber-400">
          Minha Carteira Forex (corretoras)
        </Link>
      </p>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        ForÃ§a relativa das moedas (diÃ¡rio e semanal) + assimetria de triangulaÃ§Ã£o + viÃ©s de carry
        (juros atualizados manualmente em {POLICY_RATES_UPDATED_AT}). HeurÃ­stica de leitura de
        fluxo, nÃ£o recomendaÃ§Ã£o de entrada/saÃ­da.
      </p>

      {dxy && (
        <div className="mt-6 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <p className="text-xs text-zinc-500">Ãndice DÃ³lar (DXY)</p>
          <div className="mt-1 flex items-baseline gap-3">
            <span className="text-2xl font-semibold text-black dark:text-zinc-50">{dxy.price.toFixed(2)}</span>
            <span className={changeColor(dxy.changePct)}>
              {dxy.changePct >= 0 ? "+" : ""}
              {dxy.changePct.toFixed(2)}%
            </span>
          </div>
        </div>
      )}

      {carryIdeas.length > 0 && (
        <>
          <h2 className="mt-8 text-lg font-medium text-black dark:text-zinc-50">Carry trades agora</h2>
          <CarryTradesPanel ideas={carryIdeas} />
        </>
      )}

      {mainFx.length > 0 && (
        <>
          <h2 className="mt-8 text-lg font-medium text-black dark:text-zinc-50">Pares principais (G8 + BRL)</h2>
          <div className="mt-3 divide-y divide-zinc-100 rounded-lg border border-zinc-200 bg-white dark:divide-zinc-900 dark:border-zinc-800 dark:bg-zinc-950">
            {mainFx.map((q) => (
              <div key={q.label} className="flex items-center justify-between px-4 py-2 text-sm">
                <span className="font-medium text-black dark:text-zinc-50">{q.label}</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-zinc-700 dark:text-zinc-300">{q.price < 10 ? q.price.toFixed(4) : q.price.toFixed(2)}</span>
                  <span className={changeColor(q.changePct)}>
                    {q.changePct >= 0 ? "+" : ""}
                    {q.changePct.toFixed(2)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {error && (
        <div className="mt-8 rounded border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200">
          Configure <code>DATABASE_URL</code> e rode <code>/api/cron/ingest-forex</code>. ({error})
        </div>
      )}

      {!error && ideas.length > 0 && (
        <>
          <h2 className="mt-8 text-lg font-medium text-black dark:text-zinc-50">
            Ideias da semana
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            ConvicÃ§Ã£o: <span className="font-medium text-red-600 dark:text-red-400">forte</span> Â·{" "}
            <span className="font-medium text-yellow-600 dark:text-yellow-500">mÃ©dio</span> Â·{" "}
            <span className="font-medium text-blue-600 dark:text-blue-400">fraco</span> â€” quanto
            mais forte, mais os sinais (forÃ§a, carry, assimetria, tendÃªncia) concordam entre si. O
            nÃºmero entre parÃªnteses Ã© o grau de convicÃ§Ã£o bruto (quanto maior, mais forte).
          </p>
          <form method="get" className="mt-3 flex items-end gap-2">
            <div>
              <label htmlFor="n" className="block text-xs font-medium text-zinc-500">
                Quantas ideias mostrar (1 a 30)
              </label>
              <input
                id="n"
                name="n"
                type="number"
                min={1}
                max={30}
                defaultValue={ideaCount}
                className="mt-1 w-20 rounded border border-zinc-300 bg-white px-2 py-1.5 text-sm text-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
              />
            </div>
            <button
              type="submit"
              className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              Aplicar
            </button>
          </form>
          <ul className="mt-3 space-y-2">
            {ideas.slice(0, ideaCount).map((idea, i) => (
              <li
                key={i}
                className={`rounded-lg border p-3 text-sm ${CONVICTION_STYLE[idea.conviction]}`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${CONVICTION_BADGE[idea.conviction]}`}
                  >
                    {idea.conviction} ({idea.score.toFixed(2)})
                  </span>
                  <p className={`font-medium ${CONVICTION_TEXT[idea.conviction]}`}>{idea.title}</p>
                </div>
                <p className={`mt-1 opacity-80 ${CONVICTION_TEXT[idea.conviction]}`}>{idea.detail}</p>
              </li>
            ))}
          </ul>
        </>
      )}

      {!error && (
        <>
          <h2 className="mt-10 text-lg font-medium text-black dark:text-zinc-50">
            ForÃ§a relativa das moedas (hoje)
          </h2>
          <ul className="mt-3 space-y-2">
            {strength.map((s) => (
              <li key={s.currency} className="flex items-center gap-3 text-sm">
                <span className="w-10 font-mono text-zinc-700 dark:text-zinc-300">{s.currency}</span>
                {bar(s.score, maxStrength)}
                <span className={`text-xs ${changeColor(s.score)}`}>{s.score.toFixed(2)}%</span>
              </li>
            ))}
            {strength.length === 0 && (
              <p className="text-sm text-zinc-500">
                Sem dados ainda â€” rode <code>/api/cron/ingest-forex</code>.
              </p>
            )}
          </ul>

          <h2 className="mt-10 text-lg font-medium text-black dark:text-zinc-50">
            Pares â€” sinal combinado
          </h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-200 text-left text-zinc-500 dark:border-zinc-800">
                  <th className="py-2 pr-4">Par</th>
                  <th className="py-2 pr-4">Var. dia</th>
                  <th className="py-2 pr-4">Var. semana</th>
                  <th className="py-2 pr-4">Carry</th>
                  <th className="py-2 pr-4">RSI D/W</th>
                  <th className="py-2 pr-4">Assimetria</th>
                  <th className="py-2">Sinal</th>
                </tr>
              </thead>
              <tbody>
                {signals.map((s) => (
                  <tr key={s.pair} className="border-b border-zinc-100 dark:border-zinc-900">
                    <td className="py-2 pr-4 font-medium text-black dark:text-zinc-50">
                      {s.base}/{s.quote}
                      {s.trendConsistent && (
                        <span
                          title="DiÃ¡rio e semanal apontam na mesma direÃ§Ã£o"
                          className="ml-1 text-amber-500"
                        >
                          â˜…
                        </span>
                      )}
                    </td>
                    <td className={`py-2 pr-4 ${changeColor(s.changePct)}`}>
                      {s.changePct !== null ? `${s.changePct.toFixed(2)}%` : "â€”"}
                    </td>
                    <td className={`py-2 pr-4 ${changeColor(s.weeklyChangePct)}`}>
                      {s.weeklyChangePct !== null ? `${s.weeklyChangePct.toFixed(2)}%` : "â€”"}
                    </td>
                    <td className="py-2 pr-4 text-zinc-600 dark:text-zinc-400">
                      {s.carryDiff.toFixed(2)}pp
                    </td>
                    <td className="py-2 pr-4">
                      {s.rsiDaily !== null ? (
                        <span className={
                          s.rsiDaily > 70 ? "text-red-500 dark:text-red-400" :
                          s.rsiDaily < 30 ? "text-green-500 dark:text-green-400" :
                          s.rsiDaily >= 50 ? "text-blue-600 dark:text-blue-400" :
                          "text-zinc-500 dark:text-zinc-400"
                        }>
                          {s.rsiDaily.toFixed(0)}
                          {s.rsiWeekly !== null && (
                            <span className={
                              s.rsiWeekly > 70 ? " text-red-500 dark:text-red-400" :
                              s.rsiWeekly < 30 ? " text-green-500 dark:text-green-400" :
                              s.rsiWeekly >= 50 ? " text-blue-600 dark:text-blue-400" :
                              " text-zinc-500 dark:text-zinc-400"
                            }>/{s.rsiWeekly.toFixed(0)}</span>
                          )}
                        </span>
                      ) : <span className="text-zinc-400">â€”</span>}
                    </td>
                    <td className="py-2 pr-4 text-zinc-600 dark:text-zinc-400">
                      {s.asymmetry !== null ? s.asymmetry.toFixed(2) : "â€”"}
                    </td>
                    <td className="py-2">
                      <span className={`rounded px-2 py-0.5 text-xs font-medium ${SIGNAL_STYLE[s.signal]}`}>
                        {s.signal}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {signals.length === 0 && (
              <p className="mt-4 text-sm text-zinc-500">
                Sem dados ainda â€” rode <code>/api/cron/ingest-forex</code>.
              </p>
            )}
          </div>
          <p className="mt-3 text-xs text-zinc-500">
            â˜… = tendÃªncia consistente (diÃ¡rio e semanal na mesma direÃ§Ã£o) â€” sinal mais forte que
            um movimento de um dia sÃ³.
          </p>
        </>
      )}

      {!error && entradas.length > 0 && (
        <>
          <h2 className="mt-10 text-lg font-medium text-black dark:text-zinc-50">
            {Math.min(ideaCount, entradas.length)} entradas protegidas (pares assimÃ©tricos)
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            Cada entrada usa 2 pernas que compartilham uma moeda comum em direÃ§Ãµes opostas â€”
            isso cancela o risco dessa moeda e isola uma aposta &quot;limpa&quot; nas outras
            duas (ex: comprar EUR/USD + vender EUR/NZD protege o EUR e vira, na prÃ¡tica, uma
            aposta em NZD vs USD). DireÃ§Ã£o pelo viÃ©s diÃ¡rio/semanal â€” leia o timing de entrada
            no grÃ¡fico de 4h por conta prÃ³pria (nossos dados sÃ£o diÃ¡rios, nÃ£o intradiÃ¡rios).
            Usa a mesma caixinha de &quot;quantas ideias mostrar&quot; acima. HeurÃ­stica, nÃ£o
            recomendaÃ§Ã£o de investimento.
          </p>
          <ul className="mt-3 space-y-2">
            {entradas.slice(0, ideaCount).map((e, i) => (
              <li
                key={i}
                className={`rounded-lg border p-3 text-sm ${CONVICTION_STYLE[e.conviction]}`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${CONVICTION_BADGE[e.conviction]}`}
                  >
                    {e.conviction} ({e.score.toFixed(2)})
                  </span>
                  <p className={`font-medium ${CONVICTION_TEXT[e.conviction]}`}>
                    {e.legs[0].action} {e.legs[0].pair} + {e.legs[1].action} {e.legs[1].pair}
                  </p>
                  {e.trendConsistent && (
                    <span
                      title="ViÃ©s diÃ¡rio e semanal concordam na moeda sintÃ©tica"
                      className="text-amber-500"
                    >
                      â˜…
                    </span>
                  )}
                </div>
                <p className={`mt-1 text-xs opacity-70 ${CONVICTION_TEXT[e.conviction]}`}>
                  Protege {e.hedgedCurrency} Â· aposta sintÃ©tica: {e.syntheticView}
                </p>
                <p className={`mt-1 opacity-90 ${CONVICTION_TEXT[e.conviction]}`}>{e.rationale}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

