"use client";

import { useEffect, useState, useRef } from "react";
import { alertRule, distancePct, fmtUsd as fmt, proximityWidth } from "@/lib/alertDistance";

type CoinResult = { id: string; symbol: string; name: string; thumb: string };

type Alert = {
  id: number;
  symbol: string;
  coinId: string | null;
  targetPrice: number;
  direction: string; // above | below | rise_pct | drop_pct | step
  active: string; // "true" | "false"
  triggeredAt: string | null;
  createdAt: string;
};

type PriceMap = Record<string, number>;

function CoinSearch({ onSelect }: { onSelect: (coin: CoinResult) => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CoinResult[]>([]);
  const [loading, setLoading] = useState(false);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  function search(q: string) {
    setQuery(q);
    if (debounce.current) clearTimeout(debounce.current);
    if (q.length < 2) { setResults([]); return; }
    debounce.current = setTimeout(async () => {
      setLoading(true);
      const res = await fetch(`/api/alertas/search?q=${encodeURIComponent(q)}`);
      if (res.ok) setResults(await res.json());
      setLoading(false);
    }, 350);
  }

  function pick(coin: CoinResult) {
    setQuery(`${coin.symbol} — ${coin.name}`);
    setResults([]);
    onSelect(coin);
  }

  return (
    <div className="relative">
      <label className="block text-xs text-zinc-500 mb-1">Moeda (busque qualquer cripto)</label>
      <input
        type="text"
        placeholder="ex: Bitcoin, ETH, Solana…"
        value={query}
        onChange={(e) => search(e.target.value)}
        className="w-full rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-black dark:text-zinc-100"
      />
      {loading && <p className="absolute left-0 top-full mt-1 text-xs text-zinc-400">Buscando…</p>}
      {results.length > 0 && (
        <ul className="absolute left-0 top-full z-10 mt-1 w-full rounded border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 shadow-lg">
          {results.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => pick(c)}
                className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 text-left"
              >
                {c.thumb && <img src={c.thumb} alt="" className="h-5 w-5 rounded-full" />}
                <span className="font-medium text-black dark:text-zinc-100">{c.symbol}</span>
                <span className="text-zinc-500">{c.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function AlertasPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [prices, setPrices] = useState<PriceMap>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedCoin, setSelectedCoin] = useState<CoinResult | null>(null);
  const [targetPrice, setTargetPrice] = useState("");
  const [direction, setDirection] = useState("above");
  const [msg, setMsg] = useState("");

  async function load() {
    setLoading(true);
    const res = await fetch("/api/alertas");
    if (res.ok) {
      const data: Alert[] = await res.json();
      setAlerts(data);
      // busca preços dos ativos ativos
      const activeIds = [...new Set(data.filter((a) => a.active === "true").map((a) => a.coinId).filter(Boolean))];
      if (activeIds.length > 0) {
        const pr = await fetch(
          `https://api.coingecko.com/api/v3/simple/price?ids=${activeIds.join(",")}&vs_currencies=usd`
        );
        if (pr.ok) {
          const pdata = await pr.json();
          const map: PriceMap = {};
          for (const [id, v] of Object.entries(pdata as Record<string, { usd: number }>)) {
            map[id] = v.usd;
          }
          setPrices(map);
        }
      }
    }
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCoin || !targetPrice) {
      setMsg("Selecione uma moeda e defina o preço alvo.");
      return;
    }
    setSaving(true);
    setMsg("");
    const res = await fetch("/api/alertas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        coinId: selectedCoin.id,
        coinSymbol: selectedCoin.symbol,
        targetPrice: parseFloat(targetPrice),
        direction,
      }),
    });
    if (res.ok) {
      setMsg("Alerta criado!");
      setTargetPrice("");
      setSelectedCoin(null);
      await load();
    } else {
      setMsg("Erro ao criar alerta.");
    }
    setSaving(false);
  }

  async function handleDelete(id: number) {
    await fetch(`/api/alertas?id=${id}`, { method: "DELETE" });
    await load();
  }

  // Mais perto do alvo primeiro; sem preço ou por variação, no fim.
  const active = alerts
    .filter((a) => a.active === "true")
    .map((a) => {
      const current = a.coinId ? prices[a.coinId] : undefined;
      return { ...a, current, distance: distancePct(a.direction, a.targetPrice, current) };
    })
    .sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity) || 0);
  const history = alerts.filter((a) => a.active !== "true");

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6">
      <h1 className="text-2xl font-semibold text-black dark:text-zinc-50">Alertas de Preço</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Receba uma mensagem no Telegram quando o preço atingir o alvo. Checado a cada 5 minutos.
      </p>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
      {/* Formulário */}
      <form onSubmit={handleCreate} className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-5 space-y-4">
        <h2 className="text-base font-medium text-black dark:text-zinc-50">Novo alerta</h2>
        <CoinSearch onSelect={setSelectedCoin} />
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-zinc-500 mb-1">Direção</label>
            <select
              value={direction}
              onChange={(e) => setDirection(e.target.value)}
              className="w-full rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-black dark:text-zinc-100"
            >
              <option value="above">📈 Acima de</option>
              <option value="below">📉 Abaixo de</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-500 mb-1">Preço alvo (USD)</label>
            <input
              type="number"
              min="0"
              step="any"
              placeholder="ex: 70000"
              value={targetPrice}
              onChange={(e) => setTargetPrice(e.target.value)}
              className="w-full rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-black dark:text-zinc-100"
            />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded bg-gold px-4 py-2 text-sm font-medium text-black hover:bg-gold-bright disabled:opacity-50"
          >
            {saving ? "Salvando…" : "Criar alerta"}
          </button>
          {msg && <span className="text-sm text-zinc-500">{msg}</span>}
        </div>
      </form>

      <div className="min-w-0">
      {/* Alertas ativos */}
      <h2 className="text-base font-medium text-black dark:text-zinc-50">
        Ativos ({active.length})
      </h2>
      {loading ? (
        <p className="mt-3 text-sm text-zinc-500">Carregando…</p>
      ) : active.length === 0 ? (
        <p className="mt-3 text-sm text-zinc-500">Nenhum alerta ativo. Crie o primeiro no formulário.</p>
      ) : (
        <ul className="mt-3 divide-y divide-zinc-100 dark:divide-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
          {active.map((a) => {
            const near = a.distance !== null && a.distance <= 5;
            return (
              <li key={a.id} className="grid grid-cols-[4rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-4 py-3 tabular-nums sm:grid-cols-[4rem_11rem_minmax(0,1fr)_7rem_auto]">
                <span className="font-semibold text-text">{a.symbol}</span>
                <div className="min-w-0 text-sm">
                  <p className="text-text">{alertRule(a.direction, a.targetPrice)}</p>
                  {a.current != null && <p className="text-xs text-text-muted">agora {fmt(a.current)}</p>}
                </div>
                <div className="order-last col-span-3 h-1.5 rounded bg-panel-alt sm:order-none sm:col-span-1">
                  {a.distance !== null && (
                    <div
                      className={`h-1.5 rounded ${near ? "bg-gold" : "bg-zinc-500"}`}
                      style={{ width: `${proximityWidth(a.distance)}%` }}
                    />
                  )}
                </div>
                <div className="flex items-center justify-end gap-3 sm:contents">
                  <span className={`text-right text-sm font-medium ${near ? "text-gold-bright" : "text-text-muted"}`}>
                    {a.distance === null ? "—" : a.distance === 0 ? "no alvo" : `falta ${a.distance.toFixed(1)}%`}
                  </span>
                  <button
                    onClick={() => handleDelete(a.id)}
                    aria-label={`Apagar alerta de ${a.symbol}`}
                    className="text-xs text-red-500 hover:text-red-700"
                  >
                    ✕
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Histórico */}
      {history.length > 0 && (
        <>
          <h2 className="mt-10 text-base font-medium text-zinc-400">Histórico disparado</h2>
          <ul className="mt-3 divide-y divide-zinc-100 dark:divide-zinc-900 rounded-lg border border-zinc-100 dark:border-zinc-900">
            {history.map((a) => (
              <li key={a.id} className="flex items-center justify-between px-4 py-3 opacity-50 gap-4">
                <div className="flex items-center gap-3">
                  <span className="w-16 font-semibold text-zinc-500">{a.symbol}</span>
                  <span className="text-zinc-500">{alertRule(a.direction, a.targetPrice)}</span>
                </div>
                <span className="text-xs text-zinc-400">
                  {a.triggeredAt ? new Date(a.triggeredAt).toLocaleString("pt-BR") : ""}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      </div>
      </div>
    </div>
  );
}
