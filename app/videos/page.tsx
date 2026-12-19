import { decodeEntities } from "@/lib/htmlEntities";
import { getRecentVideos, getRecentBrVideos, getRecentBrCryptoVideos, classifyTheme } from "@/lib/videos";
import { isYoutubeConnected } from "@/lib/sources/googleAuth";
import type { Conviction } from "@/lib/forex";

export const dynamic = "force-dynamic";

// Mesmo esquema de cor do Forex: forte = vermelho, médio = amarelo, fraco = azul.
const CONVICTION_BADGE: Record<Conviction, string> = {
  forte: "bg-red-600 text-white",
  médio: "bg-yellow-500 text-black",
  fraco: "bg-blue-500 text-white",
};
const CONVICTION_BORDER: Record<Conviction, string> = {
  forte: "border-red-300 dark:border-red-900",
  médio: "border-yellow-300 dark:border-yellow-900",
  fraco: "border-zinc-200 dark:border-zinc-800",
};

type VideoItem = { videoId: string; channelTitle: string; title: string; publishedAt: Date; conviction: Conviction; subscribed?: boolean };

function VideoGroup({ videos }: { videos: VideoItem[] }) {
  if (videos.length === 0) return <p className="mt-3 text-sm text-zinc-500">Nenhum vídeo nos últimos 7 dias.</p>;

  // Agrupa por tema
  const byTheme = new Map<string, VideoItem[]>();
  for (const v of videos) {
    const theme = classifyTheme(v.title);
    if (!byTheme.has(theme)) byTheme.set(theme, []);
    byTheme.get(theme)!.push(v);
  }
  // Ordem: Forte primeiro, depois Médio, depois Fraco dentro de cada grupo
  const ORDER: Record<Conviction, number> = { forte: 0, médio: 1, fraco: 2 };
  const themes = [...byTheme.entries()].sort(([, a], [, b]) => ORDER[a[0].conviction] - ORDER[b[0].conviction]);

  return (
    <div className="mt-3 space-y-6">
      {themes.map(([theme, items]) => (
        <div key={theme}>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500">{theme}</h3>
          <ul className="grid gap-2 lg:grid-cols-2">
            {items.map((v) => <VideoRow key={v.videoId} v={v} />)}
          </ul>
        </div>
      ))}
    </div>
  );
}

function VideoRow({
  v,
}: {
  v: VideoItem;
}) {
  return (
    <li
      className={`rounded border bg-white p-3 dark:bg-zinc-950 ${CONVICTION_BORDER[v.conviction]}`}
    >
      <div className="flex items-start gap-2">
        <span
          className={`mt-0.5 shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${CONVICTION_BADGE[v.conviction]}`}
        >
          {v.conviction}
        </span>
        <a
          href={`https://www.youtube.com/watch?v=${v.videoId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-black hover:underline dark:text-zinc-50"
        >
          {decodeEntities(v.title)}
        </a>
      </div>
      <div className="mt-1 pl-[46px] text-xs text-zinc-500">
        {v.channelTitle} · {v.publishedAt.toLocaleString("pt-BR")}
      </div>
    </li>
  );
}

export default async function VideosPage() {
  let followed: Awaited<ReturnType<typeof getRecentVideos>>["followed"] = [];
  let discovered: Awaited<ReturnType<typeof getRecentVideos>>["discovered"] = [];
  let acoes: Awaited<ReturnType<typeof getRecentBrVideos>>["acoes"] = [];
  let fiis: Awaited<ReturnType<typeof getRecentBrVideos>>["fiis"] = [];
  let brCripto: Awaited<ReturnType<typeof getRecentBrCryptoVideos>> = [];
  let error: string | null = null;
  let connected = false;

  try {
    connected = await isYoutubeConnected();
    [{ followed, discovered }, { acoes, fiis }, brCripto] = await Promise.all([getRecentVideos(), getRecentBrVideos(), getRecentBrCryptoVideos()]);
  } catch (e) {
    error = (e as Error).message;
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6">
      <h1 className="text-2xl font-semibold text-black dark:text-zinc-50">Vídeos</h1>
      <p className="mt-1 max-w-4xl text-sm text-zinc-600 dark:text-zinc-400">
        Vídeos novos dos canais que você realmente segue (via login com Google) + alerta de
        vídeos relevantes de canais que você não segue, sobre os temas do Radar Macro
        (internacional e nacional). Ordenados por grau de importância do assunto — mesmas cores
        da aba Forex.
      </p>

      {error && (
        <div className="mt-8 rounded border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200">
          Configure <code>DATABASE_URL</code>. ({error})
        </div>
      )}

      {!error && !connected && (
        <div className="mt-6 rounded border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-200">
          <p>YouTube ainda não conectado.</p>
          <a
            href="/api/auth/youtube"
            className="mt-2 inline-block rounded bg-gold px-3 py-1.5 text-sm font-medium text-black hover:bg-gold-bright"
          >
            Conectar com Google
          </a>
        </div>
      )}

      {!error && (
        <>
          {/* Descobertos primeiro — são os que você não veria de outra forma */}
          <h2 className="mt-8 text-lg font-medium text-black dark:text-zinc-50">
            👀 Relevante, mas você não segue
          </h2>
          <p className="mt-1 text-xs text-zinc-500">Canais fora da sua lista — o diferencial real do Radar.</p>
          <VideoGroup videos={discovered} />

          <h2 className="mt-10 text-lg font-medium text-black dark:text-zinc-50">
            🇧🇷 Cripto BR
          </h2>
          <p className="mt-1 text-xs text-zinc-500">Canais brasileiros de cripto — altas, quedas, análise de Bitcoin e altcoins.</p>
          <VideoGroup videos={brCripto} />

          <h2 className="mt-10 text-lg font-medium text-black dark:text-zinc-50">
            📈 Ações B3
          </h2>
          <p className="mt-1 text-xs text-zinc-500">Canais brasileiros de análise de ações, dividendos e mercado B3.</p>
          <VideoGroup videos={acoes} />

          <h2 className="mt-10 text-lg font-medium text-black dark:text-zinc-50">
            🏢 FIIs
          </h2>
          <p className="mt-1 text-xs text-zinc-500">Fundos imobiliários — rendimentos, vacância, análise de portfólio.</p>
          <VideoGroup videos={fiis} />

          <h2 className="mt-10 text-lg font-medium text-black dark:text-zinc-50">
            Canais que você segue
          </h2>
          <VideoGroup videos={followed} />
        </>
      )}
    </div>
  );
}
