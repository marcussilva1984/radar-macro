import "server-only";
import { db } from "@/lib/db/client";
import { carryState } from "@/lib/db/schema";
import { getForexBoard } from "@/lib/forex";
import { buildCarryIdeas } from "@/lib/carryTrades";
import { policyRatesAgeDays, POLICY_RATES_STALE_AFTER_DAYS } from "@/lib/sources/policyRates";
import { sendTelegramMessage } from "@/lib/telegram";

const pct = (v: number | null) => (v === null ? "—" : `${v >= 0 ? "+" : ""}${v.toFixed(2)}%`);

// Avisa só os pares que ENTRARAM na lista "carry + preço a favor no dia e na semana" desde a
// última rodada. Chamado logo depois do ingest-forex, 1x por dia.
export async function notifyNewCarry(): Promise<number> {
  const { signals } = await getForexBoard();
  const confirmed = buildCarryIdeas(signals).filter((i) => i.status === "confirmado");
  const before = new Set((await db.select().from(carryState)).map((r) => `${r.pair}:${r.action}`));
  const fresh = confirmed.filter((i) => !before.has(`${i.pair}:${i.action}`));

  if (fresh.length > 0) {
    const lines = fresh.map(
      (i) =>
        `• <b>${i.action === "compra" ? "Comprar" : "Vender"} ${i.label}</b>: recebe +${i.carryPp.toFixed(2)}% a.a. ` +
        `(dia ${pct(i.changePct)}, semana ${pct(i.weeklyChangePct)})`
    );
    const age = policyRatesAgeDays();
    const stale = age > POLICY_RATES_STALE_AFTER_DAYS ? `\n\n⚠️ Juros conferidos há ${age} dias.` : "";
    await sendTelegramMessage(
      `💱 <b>Carry novo a favor</b>\nJuro positivo e preço a favor no dia e na semana:\n\n${lines.join("\n")}${stale}\n\n` +
        `Dia/semana = variação do par. É um filtro, não recomendação.\nhttps://radar-macro.vercel.app/forex`
    );
  }

  // Só grava depois do envio: se o Telegram falhar, tenta de novo amanhã.
  await db.transaction(async (tx) => {
    await tx.delete(carryState);
    if (confirmed.length > 0) await tx.insert(carryState).values(confirmed.map((i) => ({ pair: i.pair, action: i.action })));
  });
  return fresh.length;
}
