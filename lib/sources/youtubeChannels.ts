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
  { channelId: "UCgKc-INBkpUL0WTudvA0aVA", label: "AlexOCrypto" },
  { channelId: "UCl2oCaw8hdR_kbqyqd2klIA", label: "Lark Davis" },
  { channelId: "UCNHz224-6zLSFgMUju__wwQ", label: "MindPillar Markets" },
  { channelId: "UCd6VYGFkZ3mFLPAyJwwTjMg", label: "Strategy (MicroStrategy)" },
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
  { channelId: "UC5D18IyKtwxlSWVgEVfxBCQ", label: "DoubleLine Capital" },
  { channelId: "UCGq-a57w-aPwyi3pW7XLiHw", label: "The Diary of a CEO" },
  { channelId: "UCGeGBMlAvIdK9ZDeCkQDE5Q", label: "New Era Finance" },
  { channelId: "UC6X0ttmzTAJt_2ebcqcIbYw", label: "Palisades Gold Radio" },
];

// Canais brasileiros de ações B3 e FIIs — ingeridos via RSS igual ao SEED_CRYPTO_CHANNELS.
// Cobertura: análise de ações, fundos imobiliários, dividendos, mercado B3.
export const SEED_BR_CHANNELS: { channelId: string; label: string }[] = [
  { channelId: "UCM3vJxmuJJkk1r0yzFI9eZg", label: "Investidor Sardinha" },
  { channelId: "UCJIcpGAVfGIVgHSQ6oCcrXg", label: "Canal do Holder" },
  { channelId: "UCT4nDeU5pv1XIGySbSK-GgA", label: "O Primo Rico" },
  { channelId: "UCxm0tptjIc76-i26EKQ9NpA", label: "InfoMoney" },
  { channelId: "UCu79AeVqrq42vmSIp1OHyfA", label: "Empiricus" },
  { channelId: "UCYSOMA4Yx1CJvrdI8epLfnA", label: "Genial Investimentos" },
  { channelId: "UC7Nnkn76ijG-vM4mfhp4Cjw", label: "Levante Investimentos" },
  { channelId: "UCuP3yzTmY6AWjIljW0GPuPg", label: "Kinea Investimentos" },
  { channelId: "UCcLvYJo2ke6Ckx4CqsEXyRQ", label: "Dicionário do Investidor" },
  { channelId: "UClmrZELCfAbZNzpl6rAT0gw", label: "Lucas FII" },
  { channelId: "UCSsKTsZ2svvg4FSujTw2oYQ", label: "asvid" },
  { channelId: "UCsra3f6ogpXhIZbSUe2OoaA", label: "Bastter" },
  { channelId: "UC_QtOskoVAUAJyWEi4wsJQg", label: "Pepa Silveira" },
  { channelId: "UCNM3TPS5ILT9YnsMcYx5KEA", label: "Luiz Fernando Roxo" },
  { channelId: "UCSPa3sI1P10trWQEHA_EUaA", label: "Investidor Mão de Vaca" },
  { channelId: "UCU_UT4dJbSSPfTK52Yz9Agw", label: "Thiago Barboza" },
  // FIIs especializados
  { channelId: "UCJrNLh4EXrJQlBEfE4HG2UA", label: "Analisando FIIs" },
  { channelId: "UC0fUu-phk5EYdaKJ4HTi6Kw", label: "FII em Foco" },
  { channelId: "UC59U-AjDIAYlA755AtdDJdw", label: "Bruno Chimarelli" },
  { channelId: "UCzLAzI6Q-0WX2IbKfLmtZUw", label: "Geração Dividendos" },
  { channelId: "UCABPN8ocVyexth-hCTfqRLw", label: "Vai Pelos Fundos" },
  { channelId: "UCyCVyK9P8CupBh0aXYh1PDg", label: "Adan Paulo" },
  { channelId: "UCyzUh6lXptccY-sRhJ4VRNg", label: "Fica Esperto" },
  { channelId: "UCuKiC7iQcgLAscdEHzwzDRQ", label: "Bruno Hermones" },
  { channelId: "UCnBNoed6NaPlpL8blj1yy8Q", label: "Clube do Valor" },
  { channelId: "UCteJrv6W7MWB5SoRvfjF36Q", label: "Mestre da Riqueza" },
  { channelId: "UCWYEpgRONhtTCJ85lrsxANQ", label: "Aposentando com FIIs" },
  { channelId: "UC16UG9BIf6OIjxp9xaeK16Q", label: "Economia e Investimentos" },
  { channelId: "UCvrVox67V9C1y819CWv5tJw", label: "Pingou Dividendos" },
  { channelId: "UCltDRGE32M6O1KmLVc99BXg", label: "Jornal do Investidor" },
  { channelId: "UCuAROhd1Aeho0sB68NmLFjQ", label: "Em Busca dos Dividendos" },
  { channelId: "UCOn6-uNuXeXJqmbywtfBgdQ", label: "Liberdade é Logo Ali" },
  { channelId: "UCEKwGLsLHb2rGwQlq0Gamuw", label: "Mirai Investing" },
  { channelId: "UCgTE8szqCEtlOZ-eYJNcxvg", label: "Terra Investimentos" },
  { channelId: "UCrNAsL_-ZJIJYZOHnIAMHow", label: "Tio Fii" },
  // Ações, dividendos e mercado B3
  { channelId: "UCUlDdZgTNDGVpe4BUt8MoAA", label: "Top Ações" },
  { channelId: "UCzrf6MHTa4kZdAWKO16F8mg", label: "Renda com Dividendos" },
  { channelId: "UCCAU8nTxlpwParIrQJhvzTA", label: "Dividendos em Ação" },
  { channelId: "UCbP7z1tQ9i9EUjOCRqOTLew", label: "Capitalizo" },
  { channelId: "UCU4AlCHPHLeT--kSWCgbHhA", label: "500 Pratas" },
  { channelId: "UCiHUp5cRkjcItPdldyJgd4Q", label: "Neto Invest" },
  { channelId: "UC3lWSaULMNQkiUExvTHywug", label: "Visão de Águia" },
  { channelId: "UCS4zk72MTTodvTgfNZVDMTA", label: "Bruno Rosolini" },
  { channelId: "UCQ7sM_Pi3cYctET4HdvlG_A", label: "Economia Sem Ruído" },
  { channelId: "UC0HZ2oXEtHhDaTcBK722UQg", label: "GS Investimentos" },
  { channelId: "UCSieFtb-DCmhsLhWaRssngQ", label: "Igor Mundstock" },
  { channelId: "UCtaP9CW0adirP4sI5GrNFWA", label: "O Despertar Financeiro" },
  { channelId: "UCIvmulcBe0kvsDiP_k2xbaQ", label: "LFX Invest" },
  { channelId: "UCAm78eUutnhZWtB8cFCzn3w", label: "Portal SmallCaps" },
  { channelId: "UCnsBWc1MiKMxrCA5QtT9Gcw", label: "HelloStocks" },
  { channelId: "UC1F0VCXfCZLcB3aNoL4ToRw", label: "Radar de RI" },
  { channelId: "UCwaFfmQlMUnYbYOnIwG6R4Q", label: "Suno Analytics" },
  { channelId: "UCs24DUPVJVd9ZnHEamTq2bQ", label: "Shorts da Bolsa" },
  { channelId: "UCP7P5ZdjFFOXb38Z1P9QPRQ", label: "Método de Investimento" },
  { channelId: "UCud6TjkYz_ZAnIeuAvbpe9g", label: "Cleison Barreto" },
  { channelId: "UC72WcGU4HpVposjNHlP3FRg", label: "Fundamentei" },
  { channelId: "UCHvDClVo5g-XxjvSELDHcpA", label: "Clube dos Dividendos" },
  { channelId: "UC09Gov0TNhlwftfxCYXNOyA", label: "Benjamin Cohen" },
  { channelId: "UCMP3ETiqEPs0RMjxH57O5DQ", label: "Suno Asset" },
  { channelId: "UC7e4HKNqVKIf_cROdO3xOHQ", label: "Finanças 101" },
  { channelId: "UCSiWv2E5kmiT-YYsxuP0PHg", label: "Coruja Club" },
  { channelId: "UCgZHUsIfZnqHPNg03vht7pg", label: "Rogério Menezes" },
  { channelId: "UCqJh7qQbiQ-5HPZkMu_hIqg", label: "Investidor Moderno" },
];

// Canais brasileiros de cripto — ingeridos via RSS igual ao SEED_BR_CHANNELS.
export const SEED_BR_CRYPTO_CHANNELS: { channelId: string; label: string }[] = [
  { channelId: "UCkuQgEkF6nq26tcFKgCtgpg", label: "João Hazim" },
  { channelId: "UCT50TWqh-Z5eo6DKJSabOMA", label: "BitNada" },
  { channelId: "UCCbpFaIRJkltWCbiFNiv2Bw", label: "Level Cripto" },
  { channelId: "UC9G2lhm0YV8qmHUAtnLcksg", label: "Dr. Cripto" },
  { channelId: "UCh_m7yu_7JnZkXUNPjfijng", label: "Coleta Cripto" },
  { channelId: "UCIF9ipDvy6YUvrToFQPhTTg", label: "Marcelo Paz" },
  { channelId: "UC-WgYn57Gm8g1YqmHHzgZdQ", label: "Matico" },
  { channelId: "UCAO7USOM64leaPZ98X3zbYA", label: "Augusto Backs" },
  { channelId: "UCssZ3vzEoC74ivU2LAJ-SjQ", label: "Academia Cripto" },
  { channelId: "UCcATtc00Y_v6pxzw5NylPUg", label: "Universidade Cripto" },
  { channelId: "UCsG6oaU2LdOD9SvwGWA_Dvw", label: "Investidor Sardinha Cripto" },
  { channelId: "UC5jJX_GHQ9NjVfwS3AeJ4Yg", label: "Crypto Sincero" },
  { channelId: "UC8dE5MelqlaiLzEMDlRYkDQ", label: "Modular Crypto" },
  { channelId: "UC_mcI6nIlx5bp8QYJuxo7Rw", label: "Casta Crypto" },
  { channelId: "UC3vmsV8HDQayd6VXX2tlMgQ", label: "Juan Montoni" },
  { channelId: "UC7DEpzwFJk2BoO3YSItgwuw", label: "Orlando Crypto" },
  { channelId: "UCHYC55glYZP1CbM5Q43cdPw", label: "Liga Crypto" },
  { channelId: "UCflxTiJxgN7X-OW1_1zNapQ", label: "Evandro Pit" },
  { channelId: "UCOLt2IK6hvvawt8AtLZ-5gw", label: "Ric Ravache - Francês Investe" },
  { channelId: "UC8tHT_yp3bpp87o8ckAr2VQ", label: "Calma Urgente" },
  { channelId: "UCb6czZiKt34s9moq-E8k-dg", label: "NoobSharks Trading Brasil" },
  { channelId: "UC21p27AtbmO2f4LHaASOwwA", label: "Rafaela Ferrari - Cripto" },
  { channelId: "UCdLKyHF7cd8RdQKtPcja36Q", label: "Luísa Pires" },
];

// Filtro de relevância para canais de cripto brasileiros.
export function isRelevantBrCryptoTitle(title: string): boolean {
  const lower = title.toLowerCase();
  if (/\b(#shorts|shorts)\b/i.test(lower)) return false;
  return /\b(bitcoin|btc|ethereum|eth|cripto|crypto|altcoin|altcoins|web3|defi|nft|blockchain|binance|solana|xrp|ripple|cardano|avalanche|polygon|matic|rally|pump|dump|alta|queda|rompimento|suporte|resistencia|resistência|análise|analise|carteira|posição|alocacao|ticker|comprar|vender|compra|venda|bull|bear|halving|dominancia|dominância|liquidação|liquidacao|shorts|longs|on.chain|on chain|metaverso|token|wallet|exchange|dex|cex)\b/i.test(lower);
}

// Filtro de relevância para canais de ações/FIIs brasileiros.
// Mais amplo que isRelevantTitle — captura termos do mercado local.
export function isRelevantBrInvestTitle(title: string): boolean {
  const lower = title.toLowerCase();
  if (/\b(#shorts|shorts)\b/i.test(lower)) return false;
  return /\b(fii|fiis|fundo imobili|ifix|dividendo|dividendos|acao|ações|acoes|b3|ibovespa|ibov|small cap|micro cap|cotacao|cotações|rendimento|vacancia|vacância|cri\b|cra\b|lci\b|lca\b|resultado|balanço|balanco|lucro|prejuízo|prejuizo|alta|queda|desempenho|análise|analise|carteira|posição|alocacao|ticker|ativo|papel|empresa|comprar|vender|compra|venda|vale\b|petrobras|itau|bradesco|ambev|wege|magalu|b3sa|cemig|energisa|eletrobras|sabesp|copel)\b/i.test(lower);
}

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
