// Sem acento e em minúsculas: em regex do JS, "irã" e "rússia" não casam com \b.
// "irã" vira "iran" antes, senão se confunde com "irá" (verbo).
const plain = (s: string) => s.normalize("NFC").toLowerCase().replace(/irã(?![a-zà-ú])/g, "iran").normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// Forte = política monetária, ou conflito com impacto direto em mercado.
const MONETARY =
  /\b(fed|powell|fomc|ecb|bce|boj|boe|copom|selic|juros|lagarde|ueda|rate (cut|hike|decision)s?|interest rates?|hik(e|es|ing)|pivot|yields?|bank of (japan|england)|banco central|central banks?|federal reserve)\b/;
const WAR =
  /\b(war|wars|guerras?|iran|ukraine|ucrania|russia|china|sanctions?|sanc(ao|oes)|tariffs?|tarifas?)\b/;
const MARKET = /\b(oil|petroleo|dollar|dolar(es)?|refinar\w*|pipeline|strait|estreito|hormuz|ormuz|markets?|mercados?)\b/;

const MEDIUM = new RegExp(
  "\\b(" +
    [
      "bitcoin", "btc", "crypto", "cripto\\w*", "ethereum", "eth", "solana", "xrp", "altcoins?", "altseason", "stablecoins?", "defi", "memecoins?",
      "gold", "ouro", "silver", "prata", "oil", "petroleo", "opec", "opep",
      "dollar", "dolar(?:es)?", "forex", "cambio", "euro", "yen", "iene", "dxy",
      "bolsas?", "acoes", "stocks?", "ibovespa", "ibov", "fiis?", "dividendos?", "wall street", "nasdaq", "s&p",
      "inflation", "inflacao", "recession", "recessao", "pib", "gdp", "debasement",
      "wars?", "guerras?", "iran", "israel", "ukraine", "ucrania", "russia", "china", "taiwan", "geopolit\\w*",
      "sanctions?", "sanc(?:ao|oes)", "tariffs?", "tarifas?",
    ].join("|") +
    ")\\b"
);

export function classifyVideoImportance(title: string): "forte" | "médio" | "fraco" {
  const t = plain(title);
  if (MONETARY.test(t) || (WAR.test(t) && MARKET.test(t))) return "forte";
  return MEDIUM.test(t) ? "médio" : "fraco";
}
