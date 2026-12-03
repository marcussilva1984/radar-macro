"use client";

import { useEffect, useState, useRef } from "react";

type CoinResult = { id: string; symbol: string; name: string; thumb: string };

type Alert = {
  id: number;
  coinId: string;
  coinSymbol: string;
  targetPrice: number;
  direction: "above" | "below";
  active: boolean;
  triggeredAt: string | null;
  createdAt: string;
};

function CoinSearch({ onSelect }: { onSelect: (coin: CoinResult) => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CoinResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<CoinResult | null>(null);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  function search(q: string) {
    setQuery(q);
    setSelected(null);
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
    setSelected(coin);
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
      {loading && (
        <p className="absolute left-0 top-full mt-1 text-xs text-zinc-400">Buscando…</p>
      )}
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
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedCoin, setSelectedCoin] = useState<CoinResult | null>(null);
  const [targetPrice, setTargetPrice] = useState("");
  const [direction, setDirection] = useState("above");
  const [msg, setMsg] = useState("");

  async function load() {
    setLoading(true);
    const res = await fetch("/api/alertas");
    if (res.ok) setAlerts(await res.json());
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

  const active = alerts.filter((a) => a.active);
  const history = alerts.filter((a) => !a.active);

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="text-2xl font-semibold text-black dark:text-zinc-50">🔔 Alertas de Preço</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Receba uma mensagem no Telegram quando o preço atingir o alvo. Checado a cada hora.
        Busque qualquer criptomoeda — não está limitado a uma lista fixa.
      </p>

      {/* Formulário */}
      <form onSubmit={handleCreate} className="mt-8 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-5 space-y-4">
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
            className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? "Salvando…" : "Criar alerta"}
          </button>
          {msg && <span className="text-sm text-zinc-500">{msg}</span>}
        </div>
      </form>

      {/* Alertas ativos */}
      <h2 className="mt-10 text-base font-medium text-black dark:text-zinc-50">
        Ativos ({active.length})
      </h2>
      {loading ? (
        <p className="mt-3 text-sm text-zinc-500">Carregando…</p>
      ) : active.length === 0 ? (
        <p className="mt-3 text-sm text-zinc-500">Nenhum alerta ativo. Crie um acima.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {active.map((a) => (
            <li key={a.id} className="flex items-center justify-between rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-3">
              <div>
                <span className="font-semibold text-black dark:text-zinc-50">{a.coinSymbol}</span>
                <span className="ml-2 text-sm text-zinc-500">
                  {a.direction === "above" ? "📈 acima de" : "📉 abaixo de"}{" "}
                  <span className="font-medium text-black dark:text-zinc-100">
                    ${a.targetPrice.toLocaleString("en-US")}
                  </span>
                </span>
              </div>
              <button
                onClick={() => handleDelete(a.id)}
                className="text-xs text-red-500 hover:text-red-700 ml-4 shrink-0"
              >
                remover
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Histórico */}
      {history.length > 0 && (
        <>
          <h2 className="mt-10 text-base font-medium text-zinc-400">Histórico disparado</h2>
          <ul className="mt-3 space-y-2">
            {history.map((a) => (
              <li key={a.id} className="flex items-center justify-between rounded border border-zinc-100 dark:border-zinc-900 px-4 py-3 opacity-60">
                <div>
                  <span className="font-semibold text-zinc-500">{a.coinSymbol}</span>
                  <span className="ml-2 text-sm text-zinc-400">
                    {a.direction === "above" ? "acima de" : "abaixo de"} ${a.targetPrice.toLocaleString("en-US")}
                  </span>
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
  );
}
