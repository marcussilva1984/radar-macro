"use client";

import { useEffect, useState } from "react";

const COINS = [
  { id: "bitcoin",   symbol: "BTC",  name: "Bitcoin" },
  { id: "ethereum",  symbol: "ETH",  name: "Ethereum" },
  { id: "solana",    symbol: "SOL",  name: "Solana" },
  { id: "ripple",    symbol: "XRP",  name: "XRP" },
  { id: "binancecoin", symbol: "BNB", name: "BNB" },
  { id: "dogecoin",  symbol: "DOGE", name: "Dogecoin" },
  { id: "cardano",   symbol: "ADA",  name: "Cardano" },
  { id: "chainlink", symbol: "LINK", name: "Chainlink" },
  { id: "avalanche-2", symbol: "AVAX", name: "Avalanche" },
  { id: "polkadot",  symbol: "DOT",  name: "Polkadot" },
];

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

export default function AlertasPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ coinId: "bitcoin", targetPrice: "", direction: "above" });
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
    if (!form.targetPrice) return;
    setSaving(true);
    setMsg("");
    const coin = COINS.find((c) => c.id === form.coinId)!;
    const res = await fetch("/api/alertas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        coinId: form.coinId,
        coinSymbol: coin.symbol,
        targetPrice: parseFloat(form.targetPrice),
        direction: form.direction,
      }),
    });
    if (res.ok) {
      setMsg("Alerta criado!");
      setForm((f) => ({ ...f, targetPrice: "" }));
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
      <p className="mt-1 text-sm text-zinc-500">Receba uma mensagem no Telegram quando o preço atingir o alvo. Checado a cada hora.</p>

      {/* Formulário */}
      <form onSubmit={handleCreate} className="mt-8 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-5 space-y-4">
        <h2 className="text-base font-medium text-black dark:text-zinc-50">Novo alerta</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="block text-xs text-zinc-500 mb-1">Moeda</label>
            <select
              value={form.coinId}
              onChange={(e) => setForm((f) => ({ ...f, coinId: e.target.value }))}
              className="w-full rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-black dark:text-zinc-100"
            >
              {COINS.map((c) => (
                <option key={c.id} value={c.id}>{c.symbol} — {c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-500 mb-1">Direção</label>
            <select
              value={form.direction}
              onChange={(e) => setForm((f) => ({ ...f, direction: e.target.value }))}
              className="w-full rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-black dark:text-zinc-100"
            >
              <option value="above">Acima de</option>
              <option value="below">Abaixo de</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-500 mb-1">Preço alvo (USD)</label>
            <input
              type="number"
              min="0"
              step="any"
              placeholder="ex: 70000"
              value={form.targetPrice}
              onChange={(e) => setForm((f) => ({ ...f, targetPrice: e.target.value }))}
              className="w-full rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-black dark:text-zinc-100"
              required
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
      <h2 className="mt-10 text-base font-medium text-black dark:text-zinc-50">Ativos ({active.length})</h2>
      {loading ? (
        <p className="mt-3 text-sm text-zinc-500">Carregando…</p>
      ) : active.length === 0 ? (
        <p className="mt-3 text-sm text-zinc-500">Nenhum alerta ativo.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {active.map((a) => (
            <li key={a.id} className="flex items-center justify-between rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-3">
              <div>
                <span className="font-semibold text-black dark:text-zinc-50">{a.coinSymbol}</span>
                <span className="ml-2 text-sm text-zinc-500">
                  {a.direction === "above" ? "acima de" : "abaixo de"}{" "}
                  <span className="font-medium text-black dark:text-zinc-100">
                    ${a.targetPrice.toLocaleString("en-US")}
                  </span>
                </span>
              </div>
              <button
                onClick={() => handleDelete(a.id)}
                className="text-xs text-red-500 hover:text-red-700"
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
