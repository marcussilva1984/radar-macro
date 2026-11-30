import "server-only";
import { db } from "@/lib/db/client";
import { youtubeVideos } from "@/lib/db/schema";
import { desc, gte, inArray, and } from "drizzle-orm";
import { SEED_BR_CHANNELS, SEED_BR_CRYPTO_CHANNELS } from "@/lib/sources/youtubeChannels";
import type { Conviction } from "@/lib/forex";

// Forte = menção DIRETA à política monetária ou conflito com impacto em mercado.
// Guerra genérica (sem termo de mercado) cai pra médio.
const MONETARY_KEYWORDS = /\bfed\b|\bpowell\b|\bfomc\b|\brate cut\b|\binterest rate\b|\bhike\b|\bpivot\b|\byield\b/i;
const WAR_MARKET_KEYWORDS = /\b(war|guerra|iran|irã|ukraine|russia|china|sanction|sanção|tariff|tarifa)\b.*\b(oil|petróleo|dollar|dólar|sanction|sanção|tariff|tarifa|refin|pipeline|strait|hormuz|market|mercado)\b|\b(oil|petróleo|dollar|dólar|refin|pipeline|strait|hormuz)\b.*\b(war|guerra|iran|irã|ukraine|russia|china)\b/i;
const MEDIO_KEYWORDS = /\bbitcoin\b|\bcrypto\b|\bcripto\b|\bgold\b|\bouro\b|\boil\b|\bopec\b|\binflation\b|\binflação\b|\brecession\b|\brecessão\b|\bdebasement\b|\bwar\b|\bguerra\b|\biran\b|\birã\b|\bukraine\b|\brussia\b|\bchina\b|\bsanction\b|\btariff\b/i;

export function classifyVideoImportance(title: string): Conviction {
  if (MONETARY_KEYWORDS.test(title) || WAR_MARKET_KEYWORDS.test(title)) return "forte";
  if (MEDIO_KEYWORDS.test(title)) return "médio";
  return "fraco";
}

// Tema principal do vídeo para agrupamento na página.
export function classifyTheme(title: string): string {
  if (/\bfed\b|\bpowell\b|\bfomc\b|\brate cut\b|\binterest rate\b|\byield\b|\bhike\b|\bpivot\b/i.test(title)) return "Fed / Política Monetária";
  if (/\btariff\b|\btrade war\b|\bcomércio\b|\btarifa\b/i.test(title)) return "Tarifas / Comércio";
  if (/\bgold\b|\bouro\b/i.test(title)) return "Ouro";
  if (/\boil\b|\bpetróleo\b|\bopec\b/i.test(title)) return "Petróleo / OPEC";
  if (/\bbitcoin\b|\bcrypto\b|\bcripto\b|\bethereeum\b|\bbtc\b/i.test(title)) return "Cripto";
  if (/\bbrasil\b|\breal\b|\bselic\b|\bcopom\b|\bboletim\b|\bbolsa\b|\bb3\b/i.test(title)) return "Brasil";
  if (/\binflation\b|\binflação\b|\bcpi\b|\bpce\b|\brecession\b|\brecessão\b/i.test(title)) return "Inflação / Recessão";
  if (/\biran\b|\birã\b|\bmiddle east\b|\boriente médio\b|\bhormuz\b/i.test(title)) return "Oriente Médio";
  if (/\bukraine\b|\brussia\b|\bzelensky\b|\bputin\b/i.test(title)) return "Rússia / Ucrânia";
  if (/\bchina\b|\bxi\b|\btaiwan\b/i.test(title)) return "China";
  if (/\bdollar\b|\bdólar\b|\bdxy\b|\beurodolar\b/i.test(title)) return "Dólar / Câmbio";
  return "Outros";
}

// Classifica vídeos de canais BR em Ações B3 vs FIIs pelo título.
export function classifyBrTheme(title: string): "Ações B3" | "FIIs" {
  if (/\b(fii|fiis|fundo imobili|ifix|cri\b|cra\b|vacancia|vacância|rendimento mensal|tijolo|papel fii|lajes|logístico|logistico)\b/i.test(title)) return "FIIs";
  return "Ações B3";
}

const BR_CHANNEL_IDS = SEED_BR_CHANNELS.map((c) => c.channelId);
const BR_CRYPTO_CHANNEL_IDS = SEED_BR_CRYPTO_CHANNELS.map((c) => c.channelId);

const ORDER: Record<Conviction, number> = { forte: 0, médio: 1, fraco: 2 };

export async function getRecentVideos(days = 7) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const rows = await db
    .select()
    .from(youtubeVideos)
    .where(gte(youtubeVideos.publishedAt, since))
    .orderBy(desc(youtubeVideos.publishedAt))
    .limit(150);

  const withConviction = rows.map((r) => ({ ...r, conviction: classifyVideoImportance(r.title) }));
  const byImportance = (a: (typeof withConviction)[number], b: (typeof withConviction)[number]) =>
    ORDER[a.conviction] - ORDER[b.conviction] || b.publishedAt.getTime() - a.publishedAt.getTime();

  const brIds = new Set([...BR_CHANNEL_IDS, ...BR_CRYPTO_CHANNEL_IDS]);
  return {
    followed: withConviction.filter((r) => r.subscribed && !brIds.has(r.channelId)).sort(byImportance),
    discovered: withConviction.filter((r) => !r.subscribed && !brIds.has(r.channelId)).sort(byImportance),
  };
}

export async function getRecentBrCryptoVideos(days = 7) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const rows = await db
    .select()
    .from(youtubeVideos)
    .where(and(gte(youtubeVideos.publishedAt, since), inArray(youtubeVideos.channelId, BR_CRYPTO_CHANNEL_IDS)))
    .orderBy(desc(youtubeVideos.publishedAt))
    .limit(80);

  const withConviction = rows.map((r) => ({ ...r, conviction: classifyVideoImportance(r.title) }));
  const byImportance = (a: (typeof withConviction)[number], b: (typeof withConviction)[number]) =>
    ORDER[a.conviction] - ORDER[b.conviction] || b.publishedAt.getTime() - a.publishedAt.getTime();

  return withConviction.sort(byImportance);
}

export async function getRecentBrVideos(days = 7) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const rows = await db
    .select()
    .from(youtubeVideos)
    .where(and(gte(youtubeVideos.publishedAt, since), inArray(youtubeVideos.channelId, BR_CHANNEL_IDS)))
    .orderBy(desc(youtubeVideos.publishedAt))
    .limit(100);

  const withConviction = rows.map((r) => ({
    ...r,
    conviction: classifyVideoImportance(r.title),
    brTheme: classifyBrTheme(r.title),
  }));
  const byImportance = (a: (typeof withConviction)[number], b: (typeof withConviction)[number]) =>
    ORDER[a.conviction] - ORDER[b.conviction] || b.publishedAt.getTime() - a.publishedAt.getTime();

  return {
    acoes: withConviction.filter((r) => r.brTheme === "Ações B3").sort(byImportance),
    fiis: withConviction.filter((r) => r.brTheme === "FIIs").sort(byImportance),
  };
}
