// Termos usados pra buscar vídeos novos sobre os temas do Radar Macro, mesmo em canais
// que você não segue (vira alerta separado na aba /videos). Foco internacional: geopolítica,
// macroeconomia, finanças e forex — cripto também, mas política/notícia doméstica do Brasil
// fica de fora (ver EXCLUDE_KEYWORDS).
export const YOUTUBE_SEARCH_TOPICS = [
  "Federal Reserve Powell interest rates",
  "global macroeconomics outlook",
  "geopolitics world economy",
  "war sanctions economy global",
  "OPEC oil price",
  "bitcoin crypto market macro",
  "forex dollar currency outlook",
  "China US trade tension",
];

// Canais americanos de cripto/altcoins conhecidos, ingeridos via RSS (grátis, sem gastar cota
// de search.list) em vez de busca por tema — ver lib/sources/youtubeRss.ts. channelId é o ID
// real do canal (não o @handle), encontrado em "Ver página do canal" > copiar URL.
export const SEED_CRYPTO_CHANNELS: { channelId: string; label: string }[] = [
  { channelId: "UCqK_GSMbpiV8spgD3ZGloSw", label: "Coin Bureau" },
  { channelId: "UCRvqjQPSeaWn-uEx-w0XOIg", label: "Benjamin Cowen" },
  { channelId: "UCbLhGKVY-bJPcawebgtNfbw", label: "Altcoin Daily" },
  { channelId: "UCAl9Ld79qaZxp9JzEOwd3aA", label: "Bankless" },
  { channelId: "UClgJyzwGs-GyaNxUHcLZrkg", label: "InvestAnswers" },
];

// Canais americanos de macro/forex/geopolítica — ingeridos via RSS igual ao SEED_CRYPTO_CHANNELS.
// MacroVoices: podcast semanal de Erik Townsend com gestores de hedge fund (macro, petróleo, juros).
// Wealthion: macro global, Fed, ouro, entrevistas com analistas institucionais.
// George Gammon: macro, Fed, dólar, inflação, sistema monetário.
// Eurodollar University: Jeff Snider — eurodólares, liquidez global, Fed (análise profunda).
// Rebel Capitalist: macro/ouro/cripto, ligado ao George Gammon.
// Real Vision: macro/forex/cripto nível institucional, entrevistas com gestores.
// ForexSignals TV: forex puro, análise técnica, swing trade.
// Adam Khoo: forex + ações, análise técnica.
export const SEED_MACRO_CHANNELS: { channelId: string; label: string }[] = [
  { channelId: "UCICRehoZjq3ZtAWgRJX118A", label: "MacroVoices" },
  { channelId: "UCKMeK-HGHfUFFArZ91rzv5A", label: "Wealthion" },
  { channelId: "UCpvyOqtEc86X8w8_Se0t4-w", label: "George Gammon" },
  { channelId: "UCrXNkk4IESnqU-8GMad2vyA", label: "Eurodollar University" },
  { channelId: "UCztm_6v-JebrX2hP2ylu92g", label: "Rebel Capitalist" },
  { channelId: "UCwSVtQvURxiyn1CQeyoExZg", label: "Real Vision" },
  { channelId: "UCYBI0zHsYhXPvVWThQOXkGA", label: "ForexSignals TV" },
  { channelId: "UCK-aOjEvZNJl3HINja0gAiQ", label: "Adam Khoo" },
];

// Canais brasileiros que você realmente quer ver, mesmo focando em conteúdo internacional —
// esses passam direto, sem aplicar o filtro de exclusão de política doméstica. Ajuste os
// termos conforme o nome exato do canal no YouTube (casamento por substring, case-insensitive).
export const TRUSTED_BR_CHANNELS = ["igor mundstock", "renauld adorno", "renaud adorno", "omnimacro", "omni macro"];

// Filtro de relevância pros vídeos dos canais que VOCÊ segue — sem isso, com centenas de
// inscrições, a lista vira "tudo que você assiste" (futebol, vlog, etc). \b garante limite de
// palavra (evita "pib" casar em "impibecável" etc).
export const RELEVANCE_KEYWORDS = [
  // macroeconomia / bancos centrais
  "\\bfed\\b", "powell", "federal reserve", "fomc", "central bank",
  "banco central", "selic", "juros", "inflaç", "inflation", "\\bpib\\b", "\\bgdp\\b",
  "recessão", "recession", "macroeconomi", "treasury", "interest rate",
  // câmbio / forex
  "dólar", "dollar", "câmbio", "\\bforex\\b", "currency",
  // criptoativos
  "bitcoin", "\\bbtc\\b", "cripto", "crypto", "ethereum", "\\beth\\b", "blockchain",
  "altcoin", "altseason", "web3", "defi", "solana", "\\bxrp\\b", "stablecoin", "memecoin",
  // geopolítica
  "geopolít", "geopolit", "guerra", "\\bwar\\b", "ucrânia", "ukraine", "rússia", "russia",
  "china", "taiwan", "\\birã\\b", "\\biran\\b", "israel", "middle east", "oriente médio",
  "petróleo", "\\boil\\b", "opep", "opec", "tarifa", "tariff", "sanç", "sanction",
];

// Ruído de política doméstica brasileira que costuma bater em keywords genéricas
// ("economia", "juros") sem ser sobre macro/geopolítica de fato — filtrado, exceto pros
// canais de TRUSTED_BR_CHANNELS.
const EXCLUDE_KEYWORDS = [
  "lula", "bolsonaro", "datafolha", "eleiç", "\\belection\\b",
  "renan santos", "pablo marçal", "flávio bolsonaro", "moraes", "\\bstf\\b",
];

// Só vídeo curto (Shorts) fica de fora — podcast, entrevista, live e debate podem (canais
// como MacroVoices, Wealthion etc são exatamente esse formato). Vale sempre, até pros canais
// de TRUSTED_BR_CHANNELS (o filtro de política doméstica é que é pulado pra eles).
const EXCLUDE_FORMAT_KEYWORDS = ["#shorts", "\\bshorts\\b"];

function matches(list: string[], lower: string): boolean {
  return list.some((kw) => new RegExp(kw, "i").test(lower));
}

export function isTrustedBrChannel(channelTitle: string): boolean {
  const lower = channelTitle.toLowerCase();
  return TRUSTED_BR_CHANNELS.some((c) => lower.includes(c));
}

export function isRelevantTitle(title: string, channelTitle = ""): boolean {
  const lower = title.toLowerCase();
  if (matches(EXCLUDE_FORMAT_KEYWORDS, lower)) return false;
  if (isTrustedBrChannel(channelTitle)) return true;
  return matches(RELEVANCE_KEYWORDS, lower) && !matches(EXCLUDE_KEYWORDS, lower);
}
