import { getTensionIndex } from "@/lib/tensionIndex";
import { getFearGreedIndex } from "@/lib/sources/fearGreed";
import { getUpcomingUSEvents } from "@/lib/sources/economicCalendar";
import { getImportantUSEventsThisWeek, type FFEventWithCountdown } from "@/lib/sources/forexFactory";
import Link from "next/link";
import { getNearestAlerts, type NearAlert } from "@/lib/nearestAlerts";
import { alertRule, fmtUsd, proximityWidth } from "@/lib/alertDistance";
import { getRecentVideos } from "@/lib/videos";
import { decodeEntities } from "@/lib/htmlEntities";
import { FLOW_SYMBOLS } from "@/lib/sources/flowSymbols";

const IMPACT_STYLE: Record<string, string> = {
  High: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
  Medium: "bg-yellow-50 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300",
};

export const dynamic = "force-dynamic";

const FLOW_LABEL = Object.fromEntries(FLOW_SYMBOLS.map((s) => [s.symbol, s.label]));

const TENSION_STYLE: Record<string, string> = {
  alta: "text-red-600 dark:text-red-400",
  média: "text-yellow-600 dark:text-yellow-500",
  baixa: "text-green-600 dark:text-green-400",
};
const TENSION_BAR: Record<string, string> = {
  alta: "bg-red-500",
  média: "bg-yellow-500",
  baixa: "bg-green-500",
};

// Cor por faixa do índice de medo/ganância (0-100): vermelho = medo extremo, verde = ganância extrema.
function fearGreedColor(value: number): string {
  if (value <= 24) return "text-red-600 dark:text-red-400";
  if (value <= 44) return "text-orange-500 dark:text-orange-400";
  if (value <= 55) return "text-zinc-500 dark:text-zinc-400";
  if (value <= 75) return "text-lime-600 dark:text-lime-400";
  return "text-green-600 dark:text-green-400";
}
function fearGreedBar(value: number): string {
  if (value <= 24) return "bg-red-500";
  if (value <= 44) return "bg-orange-500";
  if (value <= 55) return "bg-zinc-400";
  if (value <= 75) return "bg-lime-500";
  return "bg-green-500";
}
const FEAR_GREED_LABEL: Record<string, string> = {
  "Extreme Fear": "Medo extremo",
  Fear: "Medo",
  Neutral: "Neutro",
  Greed: "Ganância",
  "Extreme Greed": "Ganância extrema",
};

function StatTile({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div
      className="rounded-lg border border-border bg-panel-alt px-4 py-3"
    >
      <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
        {label}
      </p>
      <p className="mt-1 text-xl font-bold tabular-nums text-text">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-zinc-500">{sub}</p>}
    </div>
  );
}

const CONVICTION_BADGE: Record<string, string> = {
  forte: "bg-red-600 text-white",
  médio: "bg-yellow-500 text-black",
  fraco: "bg-blue-500 text-white",
};

function Panel({ title, href, children }: { title: string; href: string; children: React.ReactNode }) {
  return (
    <section className="min-w-0 rounded-lg border border-l-2 border-border border-l-gold bg-panel p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold uppercase tracking-wide text-gold-bright">{title}</p>
        <Link href={href} className="shrink-0 text-xs text-text-muted hover:text-gold-bright">
          ver tudo →
        </Link>
      </div>
      {children}
    </section>
  );
}

// Vídeos fortes das últimas 24h: os que você segue e os descobertos, mais novos primeiro.
async function getStrongVideos() {
  const { followed, discovered } = await getRecentVideos(1);
  return [...followed, ...discovered]
    .filter((v) => v.conviction === "forte")
    .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime())
    .slice(0, 5);
}

export default async function Home() {
  let tension: Awaited<ReturnType<typeof getTensionIndex>> | null = null;
  let fearGreed: Awaited<ReturnType<typeof getFearGreedIndex>> = null;
  let error: string | null = null;
  let ffEvents: FFEventWithCountdown[] = [];

  let alerts: NearAlert[] = [];
  let videos: Awaited<ReturnType<typeof getStrongVideos>> = [];
  const [t, fg, al, vi] = await Promise.allSettled([
    getTensionIndex(),
    getFearGreedIndex(),
    getNearestAlerts(5),
    getStrongVideos(),
  ]);
  if (t.status === "fulfilled") tension = t.value;
  else error = (t.reason as Error).message;
  if (fg.status === "fulfilled") fearGreed = fg.value;
  if (al.status === "fulfilled") alerts = al.value;
  if (vi.status === "fulfilled") videos = vi.value;

  try {
    ffEvents = await getImportantUSEventsThisWeek(10);
  } catch {
    // sem feed, cai no calendário fixo abaixo
  }
  const usEvents =
    ffEvents.length > 0
      ? ffEvents.map((e) => ({
          date: e.date.toISOString(),
          title: e.title,
          impact: e.impact,
          forecast: e.forecast,
          previous: e.previous,
          daysUntil: e.daysUntil,
        }))
      : getUpcomingUSEvents(6).map((e) => ({
          date: e.date,
          title: e.title,
          impact: undefined,
          forecast: undefined,
          previous: undefined,
          daysUntil: e.daysUntil,
        }));

  return (
    <div>
      <main className="mx-auto w-full max-w-7xl px-4 py-6">
        <h1 className="text-2xl font-semibold text-black dark:text-zinc-50">
          Radar Semanal
        </h1>
        <p className="mt-1 max-w-4xl text-sm text-zinc-600 dark:text-zinc-400">
          Foco: EUA (Fed, política, comércio), macroeconomia, geopolítica, criptoativos e bancos
          centrais — leitura de fluxo e narrativa, não notícia crua (isso já tem no Terminal de
          Mercado).
        </p>

        {error && (
          <div className="mt-8 rounded border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200">
            Configure <code>DATABASE_URL</code> em <code>.env.local</code> e rode os crons de
            ingestão para ver dados aqui. ({error})
          </div>
        )}

        <div className="mt-6 grid gap-3 lg:grid-cols-2">
        {tension && (
          <div className="rounded-lg border border-l-2 border-border border-l-gold bg-panel p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold uppercase tracking-wide text-gold-bright">
                Índice de Tensão do Radar
              </p>
              <span className={`text-4xl font-bold tabular-nums ${TENSION_STYLE[tension.level]}`}>
                {tension.score}
                <span className="text-sm font-normal opacity-60">/100</span>
              </span>
            </div>
            <div className="mt-2 h-2 w-full rounded bg-zinc-100 dark:bg-zinc-800">
              <div
                className={`h-2 rounded ${TENSION_BAR[tension.level]}`}
                style={{ width: `${tension.score}%` }}
              />
            </div>
            <p className={`mt-2 text-sm font-medium ${TENSION_STYLE[tension.level]}`}>
              Tensão {tension.level}: {tension.headline}
            </p>
          </div>
        )}

        {fearGreed && (
          <div
            className="rounded-lg border border-l-2 border-border border-l-gold bg-panel p-4"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold uppercase tracking-wide text-gold-bright">
                Medo &amp; Ganância (cripto)
              </p>
              <span className={`text-4xl font-bold tabular-nums ${fearGreedColor(fearGreed.value)}`}>
                {fearGreed.value}
                <span className="text-sm font-normal opacity-60">/100</span>
              </span>
            </div>
            <div className="mt-2 h-2 w-full rounded bg-zinc-100 dark:bg-zinc-800">
              <div
                className={`h-2 rounded ${fearGreedBar(fearGreed.value)}`}
                style={{ width: `${fearGreed.value}%` }}
              />
            </div>
            <p className={`mt-2 text-sm font-medium ${fearGreedColor(fearGreed.value)}`}>
              {FEAR_GREED_LABEL[fearGreed.classification] ?? fearGreed.classification}
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Fonte: alternative.me · atualizado {fearGreed.timestamp.toLocaleDateString("pt-BR")}
            </p>
          </div>
        )}

        </div>

        {tension && (
          <div className="mt-6">
            <h2 className="mb-3">Semana em números</h2>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatTile
                label="Maior movimento"
                value={
                  tension.topFlowNode
                    ? `${tension.topFlowNode.label} ${tension.topFlowNode.weeklyChangePct >= 0 ? "+" : ""}${tension.topFlowNode.weeklyChangePct.toFixed(1)}%`
                    : "—"
                }
                sub="no Mapa de Fluxo, na semana"
              />
              <StatTile
                label="Ideias fortes"
                value={`${tension.forteIdeasCount} de ${tension.totalIdeasCount}`}
                sub="convicção forte no Forex"
              />
              <StatTile
                label="Maior quebra"
                value={
                  tension.topCorrelationBreak
                    ? `${FLOW_LABEL[tension.topCorrelationBreak.a]} × ${FLOW_LABEL[tension.topCorrelationBreak.b]}`
                    : "—"
                }
                sub={
                  tension.topCorrelationBreak
                    ? `shift ${(tension.topCorrelationBreak.shift ?? 0).toFixed(2)}`
                    : "sem dado"
                }
              />
              <StatTile
                label="Próximo evento"
                value={tension.nextEvent ? `${tension.nextEvent.daysUntil}d` : "—"}
                sub={tension.nextEvent?.title}
              />
            </div>
          </div>
        )}

        <div className="mt-6 grid items-start gap-3 lg:grid-cols-3">
          {tension && tension.topForexIdeas.length > 0 && (
            <Panel title="Melhores ideias de Forex" href="/forex">
              <ul className="mt-2 divide-y divide-border">
                {tension.topForexIdeas.map((i) => (
                  <li key={i.title} className="py-2 text-sm">
                    <p className="font-medium text-text">
                      <span className={`mr-2 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${CONVICTION_BADGE[i.conviction]}`}>
                        {i.conviction}
                      </span>
                      {i.title}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs text-text-muted">{i.detail}</p>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          {alerts.length > 0 && (
            <Panel title="Alertas mais perto" href="/alertas">
              <ul className="mt-2 divide-y divide-border">
                {alerts.map((a) => (
                  <li key={a.id} className="py-2 text-sm tabular-nums">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-semibold text-text">{a.symbol}</span>
                      <span className="text-xs text-gold-bright">falta {a.distance.toFixed(1)}%</span>
                    </div>
                    <div className="mt-1 h-1 rounded bg-panel-alt">
                      <div className="h-1 rounded bg-gold" style={{ width: `${proximityWidth(a.distance)}%` }} />
                    </div>
                    <p className="mt-1 text-xs text-text-muted">
                      {alertRule(a.direction, a.targetPrice)} · agora {fmtUsd(a.current)}
                    </p>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          <Panel title="Vídeos fortes (24h)" href="/videos">
            {videos.length === 0 ? (
              <p className="mt-2 text-sm text-text-muted">Nenhum vídeo forte nas últimas 24 horas.</p>
            ) : (
              <ul className="mt-2 divide-y divide-border">
                {videos.map((v) => (
                  <li key={v.videoId} className="py-2 text-sm">
                    <a
                      href={`https://www.youtube.com/watch?v=${v.videoId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="line-clamp-2 font-medium text-text hover:text-gold-bright"
                    >
                      {decodeEntities(v.title)}
                    </a>
                    <p className="mt-0.5 text-xs text-text-muted">{v.channelTitle}</p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        {usEvents.length > 0 && (
          <div className="mt-6 rounded-lg border border-l-2 border-border border-l-gold bg-panel p-4">
            <p className="text-sm font-semibold uppercase tracking-wide text-gold-bright">
              {ffEvents.length > 0 ? "Calendário da semana (EUA)" : "Próximos eventos (EUA)"}
            </p>
            <ul className="mt-2 divide-y divide-zinc-100 dark:divide-zinc-800">
              {usEvents.map((e) => (
                <li key={e.date + e.title} className="py-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300">
                      {e.impact && (
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${IMPACT_STYLE[e.impact] ?? "bg-zinc-100 text-zinc-500 dark:bg-zinc-800"}`}
                        >
                          {e.impact === "High" ? "alto" : "médio"}
                        </span>
                      )}
                      {e.title}
                    </span>
                    <span className="shrink-0 rounded bg-zinc-100 px-2 py-0.5 text-xs text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                      {e.daysUntil <= 0 ? "hoje" : e.daysUntil === 1 ? "amanhã" : `${e.daysUntil}d`}
                    </span>
                  </div>
                  {(e.forecast || e.previous) && (
                    <p className="mt-0.5 pl-0 text-xs text-zinc-400">
                      {e.forecast && `previsão: ${e.forecast}`}
                      {e.forecast && e.previous && " · "}
                      {e.previous && `anterior: ${e.previous}`}
                    </p>
                  )}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[11px] text-zinc-400">
              Fonte: {ffEvents.length > 0 ? "ForexFactory (feed público)" : "calendários oficiais (BLS e Fed)"}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
