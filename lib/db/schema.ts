import { pgTable, serial, text, timestamp, doublePrecision, boolean, index, uniqueIndex } from "drizzle-orm/pg-core";

// Eventos: decisões/falas de bancos centrais, geopolítica, dados macro.
export const macroEvents = pgTable(
  "macro_events",
  {
    id: serial("id").primaryKey(),
    category: text("category").notNull(), // 'central_bank' | 'geopolitics' | 'macro_data'
    country: text("country").notNull(), // 'US' | 'BR' | 'EU' | 'UK' | 'AU' | 'NZ' | 'CH' | 'CN' | 'GLOBAL'
    title: text("title").notNull(),
    sourceUrl: text("source_url"),
    sourceName: text("source_name").notNull(), // ex: 'federalreserve.gov', 'reuters-world-rss'
    tags: text("tags").array().notNull().default([]), // ex: ['juros','tarifa','opep']
    publishedAt: timestamp("published_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("macro_events_published_at_idx").on(t.publishedAt),
    index("macro_events_category_idx").on(t.category),
    uniqueIndex("macro_events_source_url_idx").on(t.sourceUrl),
  ]
);

// Série diária de "força relativa" por ativo de fluxo (DXY, ouro, treasuries, BTC, S&P, etc).
export const flowSeries = pgTable(
  "flow_series",
  {
    id: serial("id").primaryKey(),
    symbol: text("symbol").notNull(), // ex: 'DXY', 'GOLD', 'US10Y', 'BTC', 'SPX'
    date: timestamp("date", { withTimezone: true }).notNull(),
    close: doublePrecision("close").notNull(),
    changePct: doublePrecision("change_pct"), // variação vs. fechamento anterior
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("flow_series_symbol_date_idx").on(t.symbol, t.date),
    uniqueIndex("flow_series_symbol_date_unique").on(t.symbol, t.date),
  ]
);

// Vídeos do YouTube relevantes aos temas rastreados (busca por keyword, sem OAuth).
export const youtubeVideos = pgTable(
  "youtube_videos",
  {
    id: serial("id").primaryKey(),
    videoId: text("video_id").notNull(),
    channelId: text("channel_id").notNull(),
    channelTitle: text("channel_title").notNull(),
    title: text("title").notNull(),
    matchedTags: text("matched_tags").array().notNull().default([]),
    subscribed: boolean("subscribed").notNull().default(false), // canal está na sua lista (lib/sources/youtubeChannels.ts)
    publishedAt: timestamp("published_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("youtube_videos_published_at_idx").on(t.publishedAt),
    uniqueIndex("youtube_videos_video_id_idx").on(t.videoId),
  ]
);

// Token OAuth do Google/YouTube (single-user — este app é só seu, não é multi-tenant).
// refreshToken não expira sozinho; accessToken é renovado a partir dele quando expira.
export const youtubeAuth = pgTable("youtube_auth", {
  id: serial("id").primaryKey(),
  accessToken: text("access_token").notNull(),
  refreshToken: text("refresh_token").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// Resumo semanal gerado (Fase 1: texto simples a partir dos eventos de maior "surpresa").
export const weeklySummaries = pgTable(
  "weekly_summaries",
  {
    id: serial("id").primaryKey(),
    weekStart: timestamp("week_start", { withTimezone: true }).notNull(),
    summary: text("summary").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("weekly_summaries_week_start_idx").on(t.weekStart)]
);

// Snapshot semanal das ideias de Forex, pra depois checar se o par realmente foi na direção
// apontada (track record — transforma a heurística num histórico verificável).
export const ideaSnapshots = pgTable(
  "idea_snapshots",
  {
    id: serial("id").primaryKey(),
    pair: text("pair").notNull(),
    signal: text("signal").notNull(), // 'alta' | 'queda'
    conviction: text("conviction").notNull(), // 'forte' | 'médio' | 'fraco'
    score: doublePrecision("score").notNull(),
    closeAtSnapshot: doublePrecision("close_at_snapshot").notNull(),
    outcome: text("outcome"), // null até avaliar; depois 'acerto' | 'erro'
    actualChangePct: doublePrecision("actual_change_pct"),
    evaluatedAt: timestamp("evaluated_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("idea_snapshots_created_at_idx").on(t.createdAt)]
);

// Alertas de preço de cripto — dispara Telegram quando o preço cruzar o alvo.
export const priceAlerts = pgTable(
  "price_alerts",
  {
    id: serial("id").primaryKey(),
    symbol: text("symbol").notNull(),         // ex: 'BTC', 'ETH'
    assetClass: text("asset_class").notNull().default("cripto"),
    label: text("label").notNull(),
    coinId: text("coin_id"),                  // id CoinGecko, ex: 'bitcoin'
    direction: text("direction").notNull(),   // 'above' | 'below' | 'rise_pct' | 'drop_pct' | 'step' (os 3 últimos só pelo Terminal)
    targetPrice: doublePrecision("target_price").notNull(),
    active: text("active").notNull().default("true"), // stored as text "true"/"false"
    triggeredAt: timestamp("triggered_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("price_alerts_active_idx").on(t.active)]
);

// Ideias de ações/FII da B3 (última rodada do cron ingest-b3 — apagada e regravada a cada run).
export const b3Ideas = pgTable(
  "b3_ideas",
  {
    id: serial("id").primaryKey(),
    symbol: text("symbol").notNull(),
    kind: text("kind").notNull(), // 'acao' | 'fii'
    signal: text("signal").notNull(), // 'alta' | 'queda'
    conviction: text("conviction").notNull(), // 'forte' | 'médio' | 'fraco'
    score: doublePrecision("score").notNull(),
    title: text("title").notNull(),
    detail: text("detail").notNull(),
    computedAt: timestamp("computed_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("b3_ideas_kind_idx").on(t.kind)]
);

// Estado do regime de tensão — salvo a cada rodada do cron semanal.
// Pra detectar virada (baixa→média, média→alta, etc.) e mandar Telegram só nesse caso.
export const tensionState = pgTable("tension_state", {
  id: serial("id").primaryKey(),
  level: text("level").notNull(), // 'baixa' | 'média' | 'alta'
  score: doublePrecision("score").notNull(),
  headline: text("headline").notNull(),
  recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull().defaultNow(),
});

// Pares que estavam na lista "carry confirmado" na última rodada, pra avisar só os novos.
export const carryState = pgTable("carry_state", {
  pair: text("pair").primaryKey(),
  action: text("action").notNull(), // 'compra' | 'venda'
  recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull().defaultNow(),
});

// Histórico semanal das maiores quebras de correlação entre ativos de fluxo.
// Cada semana salva os top-5 pares com maior shift (|corr7d - corr30d|).
export const correlationBreaks = pgTable(
  "correlation_breaks",
  {
    id: serial("id").primaryKey(),
    weekStart: timestamp("week_start", { withTimezone: true }).notNull(),
    pairA: text("pair_a").notNull(),
    pairB: text("pair_b").notNull(),
    corr7d: doublePrecision("corr7d"),
    corr30d: doublePrecision("corr30d"),
    shift: doublePrecision("shift"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("correlation_breaks_week_idx").on(t.weekStart)]
);

// Lançamentos manuais de saldo por corretora — você preenche periodicamente, e o app calcula
// lucro/porcentagem em janelas de 7/15/30 dias a partir da série de saldos + aportes/saques.
export const brokerBalances = pgTable(
  "broker_balances",
  {
    id: serial("id").primaryKey(),
    broker: text("broker").notNull(), // 'EBC' | 'ICMarkets' | 'FBS'
    entryDate: timestamp("entry_date", { withTimezone: true }).notNull(),
    balance: doublePrecision("balance").notNull(),
    deposit: doublePrecision("deposit").notNull().default(0),
    withdrawal: doublePrecision("withdrawal").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("broker_balances_broker_date_idx").on(t.broker, t.entryDate),
    uniqueIndex("broker_balances_broker_date_unique").on(t.broker, t.entryDate),
  ]
);

// Configurações da aba Carteira (linha única, id=1) — hoje só a meta mensal de rendimento,
// usada pelo painel "Metas do mês", pelos Insights e pelo resumo semanal do Telegram.
export const carteiraSettings = pgTable("carteira_settings", {
  id: serial("id").primaryKey(),
  monthlyGoalPct: doublePrecision("monthly_goal_pct").notNull().default(2),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
