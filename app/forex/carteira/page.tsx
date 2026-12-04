import {
  getBrokerSummaries,
  getAllEntries,
  getMonthToDateStats,
  getMonthlyGoalPct,
  DEFAULT_MONTHLY_GOAL_PCT,
  BROKERS,
  type PeriodStats,
  type SinceLastUpdateStats,
} from "@/lib/brokerPortfolio";
import { BrokerBalanceForm } from "@/app/components/BrokerBalanceForm";
import { redirect } from "next/navigation";
import { getForexBoard } from "@/lib/forex";
import { buildCarryIdeas } from "@/lib/carryTrades";
import { CarrySidebar } from "@/app/components/CarryTrades";
import { brToday } from "@/lib/brTime";
import { requestIsCarteiraAuthorized } from "@/lib/carteiraAuth";
import { PortfolioSimulator } from "@/app/components/PortfolioSimulator";
import { BalanceChart } from "@/app/components/BalanceChart";
import { EntryRow } from "@/app/components/EntryRow";
import { MonthGoalPanel } from "@/app/components/MonthGoalPanel";
import { MonthlyPnL } from "@/app/components/MonthlyPnL";

export const revalidate = 300;

function pctColor(v: number | null) {
  if (v === null) return "text-zinc-400";
  return v >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400";
}

function money(v: number, opts?: Intl.NumberFormatOptions) {
  return `$${v.toLocaleString("pt-BR", { maximumFractionDigits: 2, ...opts })}`;
}

function PeriodCell({ p }: { p: PeriodStats | null }) {
  if (!p) return <td className="py-2 pr-4 align-top text-zinc-400">â€”</td>;
  return (
    <td className={`py-2 pr-4 align-top ${pctColor(p.profit)}`}>
      <div className="font-medium">
        {money(p.profit)} ({p.profitPct.toFixed(1)}%)
      </div>
      <div className="mt-0.5 text-xs font-normal text-zinc-500">
        {p.deposits > 0 && <span>depÃ³sito {money(p.deposits)} </span>}
        {p.withdrawals > 0 && <span>retirada {money(p.withdrawals)}</span>}
        {p.deposits === 0 && p.withdrawals === 0 && <span>sem aporte/saque</span>}
      </div>
    </td>
  );
}

function SinceLastUpdateCell({ p }: { p: SinceLastUpdateStats | null }) {
  if (!p) return <td className="py-2 pr-4 align-top text-zinc-400">â€”</td>;
  return (
    <td className={`py-2 pr-4 align-top ${pctColor(p.profit)}`}>
      <div className="font-medium">
        {money(p.profit)} ({p.profitPct.toFixed(1)}%)
      </div>
      <div className="mt-0.5 text-xs font-normal text-zinc-500">
        em {p.days} dia{p.days > 1 ? "s" : ""}
        {p.deposits > 0 && <span> Â· depÃ³sito {money(p.deposits)}</span>}
        {p.withdrawals > 0 && <span> Â· retirada {money(p.withdrawals)}</span>}
      </div>
    </td>
  );
}

export default async function CarteiraPage({
  searchParams,
}: {
  searchParams: Promise<{ dias?: string }>;
}) {
  if (!(await requestIsCarteiraAuthorized())) redirect("/entrar?next=/forex/carteira");

  const { dias } = await searchParams;
  const days = Math.min(365, Math.max(1, Number(dias) || 7));

  let summaries: Awaited<ReturnType<typeof getBrokerSummaries>> = [];
  let entries: Awaited<ReturnType<typeof getAllEntries>> = [];
  let monthProgress: Awaited<ReturnType<typeof getMonthToDateStats>> = null;
  let goalPct = DEFAULT_MONTHLY_GOAL_PCT;
  let error: string | null = null;

  try {
    [summaries, entries, monthProgress, goalPct] = await Promise.all([
      getBrokerSummaries(days),
      getAllEntries(),
      getMonthToDateStats(),
      getMonthlyGoalPct(),
    ]);
  } catch (e) {
    error = (e as Error).message;
  }

  // Dicas de carry na barra lateral â€” se o board de Forex falhar, a Carteira continua funcionando.
  const carryIdeas = await getForexBoard()
    .then((b) => buildCarryIdeas(b.signals))
    .catch(() => []);

  const totalBalance = summaries.reduce((acc, s) => acc + (s.currentBalance ?? 0), 0);
  const withData = summaries.map((s) => s.period).filter((p): p is PeriodStats => p !== null);
  const totalPeriod: PeriodStats | null =
    withData.length === 0
      ? null
      : (() => {
          const profit = withData.reduce((acc, p) => acc + p.profit, 0);
          const deposits = withData.reduce((acc, p) => acc + p.deposits, 0);
          const withdrawals = withData.reduce((acc, p) => acc + p.withdrawals, 0);
          const base = totalBalance - profit;
          return { profit, profitPct: base > 0 ? (profit / base) * 100 : 0, deposits, withdrawals };
        })();

  const withSinceLast = summaries
    .map((s) => s.sinceLastUpdate)
    .filter((p): p is SinceLastUpdateStats => p !== null);
  const totalSinceLastUpdate: SinceLastUpdateStats | null =
    withSinceLast.length === 0
      ? null
      : (() => {
          const profit = withSinceLast.reduce((acc, p) => acc + p.profit, 0);
          const deposits = withSinceLast.reduce((acc, p) => acc + p.deposits, 0);
          const withdrawals = withSinceLast.reduce((acc, p) => acc + p.withdrawals, 0);
          const base = totalBalance - profit;
          const days = Math.max(...withSinceLast.map((p) => p.days));
          const fromDate = withSinceLast.reduce(
            (acc, p) => (p.fromDate < acc ? p.fromDate : acc),
            withSinceLast[0].fromDate
          );
          return {
            profit,
            profitPct: base > 0 ? (profit / base) * 100 : 0,
            deposits,
            withdrawals,
            days,
            fromDate,
          };
        })();

  const { day: dayOfMonth, daysInMonth } = brToday();
  const daysLeftInMonth = daysInMonth - dayOfMonth;

  const insights: string[] = [];
  const withPeriod = summaries.filter((s): s is typeof s & { period: PeriodStats } => s.period !== null);
  if (withPeriod.length > 0) {
    const best = withPeriod.reduce((a, b) => (b.period.profitPct > a.period.profitPct ? b : a));
    const worst = withPeriod.reduce((a, b) => (b.period.profitPct < a.period.profitPct ? b : a));
    if (best.broker !== worst.broker) {
      insights.push(
        `Melhor corretora nos Ãºltimos ${days} dia${days > 1 ? "s" : ""}: ${best.broker} (${best.period.profitPct >= 0 ? "+" : ""}${best.period.profitPct.toFixed(1)}%). Pior: ${worst.broker} (${worst.period.profitPct >= 0 ? "+" : ""}${worst.period.profitPct.toFixed(1)}%).`
      );
    }
  }
  if (monthProgress) {
    const proRata = (goalPct * monthProgress.daysElapsed) / monthProgress.daysInMonth;
    const base = monthProgress.baseBalance || 1;
    const actualPct = (monthProgress.profit / base) * 100;
    const diff = actualPct - proRata;
    const goalUsd = (base * goalPct) / 100;
    const missingUsd = goalUsd - monthProgress.profit;
    insights.push(
      `Faltam ${daysLeftInMonth} dia${daysLeftInMonth !== 1 ? "s" : ""} pro fim do mÃªs. VocÃª estÃ¡ ${diff >= 0 ? "Ã  frente" : "atrÃ¡s"} da sua meta de ${goalPct}%/mÃªs em ${Math.abs(diff).toFixed(1)}pp.`
    );
    insights.push(
      missingUsd <= 0
        ? `Meta do mÃªs (${money(goalUsd)}) jÃ¡ batida â€” ${money(-missingUsd)} acima.`
        : `Pra bater a meta do mÃªs (${money(goalUsd)}) faltam ${money(missingUsd)}${daysLeftInMonth > 0 ? ` â€” cerca de ${money(missingUsd / daysLeftInMonth)} por dia atÃ© o fim do mÃªs` : ""}.`
    );
  }
  const monthSummary = monthProgress
    ? (() => {
        const base = monthProgress.baseBalance || 1;
        const pct = (monthProgress.profit / base) * 100;
        const goalUsd = (base * goalPct) / 100;
        return {
          profit: monthProgress.profit,
          pct,
          goalUsd,
          missing: goalUsd - monthProgress.profit,
          progress: goalPct > 0 ? Math.max(0, Math.min(100, (pct / goalPct) * 100)) : 0,
        };
      })()
    : null;

  if (totalPeriod) {
    insights.push(
      `PatrimÃ´nio total em forex: ${money(totalBalance)}, ${totalPeriod.profit >= 0 ? "lucro" : "prejuÃ­zo"} de ${money(Math.abs(totalPeriod.profit))} (${totalPeriod.profitPct >= 0 ? "+" : ""}${totalPeriod.profitPct.toFixed(1)}%) nos Ãºltimos ${days} dias.`
    );
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0">
      <h1 className="text-2xl font-semibold text-black dark:text-zinc-50">Carteira</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Saldo das suas corretoras de forex (preenchimento manual). Lucro descontando
        depÃ³sitos/retiradas do perÃ­odo, pra nÃ£o confundir aporte com ganho â€” em USD.
      </p>

      {error && (
        <div className="mt-8 rounded border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200">
          {error}
        </div>
      )}

      {!error && (
        <>
          {monthSummary && (
            <div className="mt-6 rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                Resultado do mÃªs (dia 1 a {dayOfMonth}/{daysInMonth})
              </p>
              <div className="mt-2 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <p className="text-xs text-zinc-500">Lucro no mÃªs</p>
                  <p className={`text-2xl font-semibold ${pctColor(monthSummary.profit)}`}>
                    {monthSummary.profit >= 0 ? "+" : "-"}
                    {money(Math.abs(monthSummary.profit))}
                  </p>
                  <p className={`text-sm ${pctColor(monthSummary.pct)}`}>
                    {monthSummary.pct >= 0 ? "+" : ""}
                    {monthSummary.pct.toFixed(2)}%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Meta ({goalPct}%)</p>
                  <p className="text-2xl font-semibold text-black dark:text-zinc-50">{money(monthSummary.goalUsd)}</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">{monthSummary.missing > 0 ? "Falta" : "Acima da meta"}</p>
                  <p className={`text-2xl font-semibold ${monthSummary.missing > 0 ? "text-black dark:text-zinc-50" : "text-green-600 dark:text-green-400"}`}>
                    {money(Math.abs(monthSummary.missing))}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Saldo total</p>
                  <p className="text-2xl font-semibold text-black dark:text-zinc-50">{money(totalBalance)}</p>
                </div>
              </div>
              <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                <div
                  className={`h-full rounded-full ${monthSummary.missing <= 0 ? "bg-green-500" : "bg-blue-500"}`}
                  style={{ width: `${monthSummary.progress}%` }}
                />
              </div>
              <p className="mt-1 text-right text-xs text-zinc-500">
                {monthSummary.progress.toFixed(0)}% da meta Â· faltam {daysLeftInMonth} dia{daysLeftInMonth !== 1 ? "s" : ""}
              </p>
            </div>
          )}

          <div className="mt-6 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-xs font-medium text-zinc-500">Novo lanÃ§amento</p>
            <div className="mt-2">
              <BrokerBalanceForm />
            </div>
          </div>

          <h2 className="mt-8 text-lg font-medium text-black dark:text-zinc-50">
            EvoluÃ§Ã£o do saldo
          </h2>
          <p className="mt-1 text-xs text-zinc-500">Saldo total e por corretora ao longo do tempo.</p>
          <div className="mt-3 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <BalanceChart entries={entries} brokers={BROKERS} />
          </div>

          {insights.length > 0 && (
            <>
              <h2 className="mt-8 text-lg font-medium text-black dark:text-zinc-50">Insights</h2>
              <ul className="mt-3 space-y-2">
                {insights.map((text, i) => (
                  <li
                    key={i}
                    className="rounded-lg border border-zinc-200 bg-white p-3 text-sm text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
                  >
                    {text}
                  </li>
                ))}
              </ul>
            </>
          )}

          <h2 className="mt-8 text-lg font-medium text-black dark:text-zinc-50">
            Metas do mÃªs
          </h2>
          <div className="mt-3 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <MonthGoalPanel entries={entries} brokers={BROKERS} initialGoalPct={goalPct} />
          </div>

          <h2 className="mt-8 text-lg font-medium text-black dark:text-zinc-50">
            Rentabilidade mensal
          </h2>
          <div className="mt-3 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <MonthlyPnL entries={entries} brokers={BROKERS} />
          </div>

          <h2 className="mt-8 text-lg font-medium text-black dark:text-zinc-50">
            Lucro desde a Ãºltima atualizaÃ§Ã£o
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            Calculado automaticamente entre os dois Ãºltimos lanÃ§amentos de cada corretora â€” nÃ£o
            importa de quantos em quantos dias vocÃª atualiza o saldo.
          </p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-200 text-left text-zinc-500 dark:border-zinc-800">
                  <th className="py-2 pr-4">Corretora</th>
                  <th className="py-2 pr-4">Saldo</th>
                  <th className="py-2 pr-4">Lucro desde a Ãºltima atualizaÃ§Ã£o</th>
                </tr>
              </thead>
              <tbody>
                {summaries.map((s) => (
                  <tr key={s.broker} className="border-b border-zinc-100 dark:border-zinc-900">
                    <td className="py-2 pr-4 align-top font-medium text-black dark:text-zinc-50">
                      {s.broker}
                    </td>
                    <td className="py-2 pr-4 align-top">
                      {s.currentBalance !== null ? money(s.currentBalance) : "â€”"}
                    </td>
                    <SinceLastUpdateCell p={s.sinceLastUpdate} />
                  </tr>
                ))}
                <tr className="font-semibold text-black dark:text-zinc-50">
                  <td className="py-2 pr-4 align-top">Total</td>
                  <td className="py-2 pr-4 align-top">{money(totalBalance)}</td>
                  <SinceLastUpdateCell p={totalSinceLastUpdate} />
                </tr>
              </tbody>
            </table>
            <p className="mt-3 text-xs text-zinc-500">
              SÃ³ calcula quando a corretora jÃ¡ tem pelo menos 2 lanÃ§amentos.
            </p>
          </div>

          <form
            method="get"
            className="mt-6 flex items-end gap-2 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950"
          >
            <div>
              <label htmlFor="dias" className="block text-xs font-medium text-zinc-500">
                Lucro dos Ãºltimos N dias (1 a 365)
              </label>
              <input
                id="dias"
                name="dias"
                type="number"
                min={1}
                max={365}
                defaultValue={days}
                className="mt-1 w-24 rounded border border-zinc-300 bg-white px-2 py-1.5 text-sm text-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
              />
            </div>
            <button
              type="submit"
              className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              Aplicar
            </button>
            <a
              href={`?dias=${dayOfMonth}`}
              className="rounded border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
            >
              MÃªs atual (dia 1 a hoje)
            </a>
          </form>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-200 text-left text-zinc-500 dark:border-zinc-800">
                  <th className="py-2 pr-4">Corretora</th>
                  <th className="py-2 pr-4">Saldo</th>
                  <th className="py-2 pr-4">
                    Lucro {days} dia{days > 1 ? "s" : ""} (lucro % Â· depÃ³sito Â· retirada)
                  </th>
                  <th className="py-2">Atualizado</th>
                </tr>
              </thead>
              <tbody>
                {summaries.map((s) => (
                  <tr key={s.broker} className="border-b border-zinc-100 dark:border-zinc-900">
                    <td className="py-2 pr-4 align-top font-medium text-black dark:text-zinc-50">
                      {s.broker}
                    </td>
                    <td className="py-2 pr-4 align-top">
                      {s.currentBalance !== null ? money(s.currentBalance) : "â€”"}
                    </td>
                    <PeriodCell p={s.period} />
                    <td className="py-2 align-top text-xs text-zinc-500">
                      {s.lastEntryDate ? s.lastEntryDate.toLocaleDateString("pt-BR") : "â€”"}
                    </td>
                  </tr>
                ))}
                <tr className="font-semibold text-black dark:text-zinc-50">
                  <td className="py-2 pr-4 align-top">Total</td>
                  <td className="py-2 pr-4 align-top">{money(totalBalance)}</td>
                  <PeriodCell p={totalPeriod} />
                  <td></td>
                </tr>
              </tbody>
            </table>
            <p className="mt-3 text-xs text-zinc-500">
              SÃ³ calcula quando houver um lanÃ§amento anterior Ã  janela escolhida â€” com um Ãºnico
              saldo cadastrado, ainda nÃ£o dÃ¡ pra calcular.
            </p>
          </div>

          <h2 className="mt-10 text-lg font-medium text-black dark:text-zinc-50">
            HistÃ³rico de lanÃ§amentos
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            Cada linha Ã© um lanÃ§amento seu â€” pra vocÃª ver exatamente quando fez cada depÃ³sito,
            retirada ou atualizaÃ§Ã£o de saldo.
          </p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-200 text-left text-zinc-500 dark:border-zinc-800">
                  <th className="py-2 pr-4">Data</th>
                  <th className="py-2 pr-4">Corretora</th>
                  <th className="py-2 pr-4">Saldo</th>
                  <th className="py-2 pr-4">DepÃ³sito</th>
                  <th className="py-2 pr-4">Retirada</th>
                  <th className="py-2"></th>
                </tr>
              </thead>
              <tbody>
                {entries.map((e) => (
                  <EntryRow key={e.id} entry={e} />
                ))}
                {entries.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-4 text-center text-zinc-500">
                      Nenhum lanÃ§amento ainda.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <PortfolioSimulator initialBalance={totalBalance} />
        </>
      )}
      </div>

      {carryIdeas.length > 0 && (
        <div className="lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:self-start lg:overflow-y-auto">
          <CarrySidebar ideas={carryIdeas} />
        </div>
      )}
    </div>
  );
}

