import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { priceAlerts } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getCoinMarkets } from "@/lib/sources/coingecko";
import { sendTelegramMessage } from "@/lib/telegram";

export const maxDuration = 30;

// Roda a cada hora — compara preço atual de cada alerta ativo e dispara Telegram se cruzou.
export async function GET(req: Request) {
  const auth = req.headers.get("authorization");
  if (!process.env.CRON_SECRET || auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const active = await db.select().from(priceAlerts).where(eq(priceAlerts.active, true));
  if (active.length === 0) return NextResponse.json({ ok: true, checked: 0, triggered: 0 });

  const coinIds = [...new Set(active.map((a) => a.coinId))];
  const markets = await getCoinMarkets(coinIds);
  const priceMap = new Map(markets.map((m) => [m.id, m.price]));

  let triggered = 0;
  for (const alert of active) {
    const price = priceMap.get(alert.coinId);
    if (price == null) continue;

    const hit =
      (alert.direction === "above" && price >= alert.targetPrice) ||
      (alert.direction === "below" && price <= alert.targetPrice);

    if (hit) {
      const dir = alert.direction === "above" ? "acima de" : "abaixo de";
      const emoji = alert.direction === "above" ? "🚀" : "📉";
      await sendTelegramMessage(
        `${emoji} <b>Alerta de preço atingido!</b>\n\n` +
        `<b>${alert.coinSymbol}</b> está $${price.toLocaleString("en-US", { maximumFractionDigits: 2 })} ` +
        `(alvo: ${dir} $${alert.targetPrice.toLocaleString("en-US", { maximumFractionDigits: 2 })})`
      );
      await db.update(priceAlerts)
        .set({ active: false, triggeredAt: new Date() })
        .where(eq(priceAlerts.id, alert.id));
      triggered++;
    }
  }

  return NextResponse.json({ ok: true, checked: active.length, triggered });
}
