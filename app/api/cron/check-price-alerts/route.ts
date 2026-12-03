import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { priceAlerts } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { sendTelegramMessage } from "@/lib/telegram";

export const maxDuration = 30;

export async function GET(req: Request) {
  const auth = req.headers.get("authorization");
  if (!process.env.CRON_SECRET || auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const active = await db.select().from(priceAlerts).where(eq(priceAlerts.active, "true"));
  if (active.length === 0) return NextResponse.json({ ok: true, checked: 0, triggered: 0 });

  const coinIds = [...new Set(active.map((a) => a.coinId).filter(Boolean))];
  if (coinIds.length === 0) return NextResponse.json({ ok: true, checked: 0, triggered: 0 });

  const res = await fetch(
    `https://api.coingecko.com/api/v3/simple/price?ids=${coinIds.join(",")}&vs_currencies=usd`
  );
  if (!res.ok) return NextResponse.json({ error: "coingecko error" }, { status: 502 });
  const data = await res.json() as Record<string, { usd: number }>;

  let triggered = 0;
  for (const alert of active) {
    const coinId = alert.coinId;
    if (!coinId) continue;
    const price = data[coinId]?.usd;
    if (price == null) continue;

    const hit =
      (alert.direction === "above" && price >= alert.targetPrice) ||
      (alert.direction === "below" && price <= alert.targetPrice);

    if (hit) {
      const dir = alert.direction === "above" ? "acima de" : "abaixo de";
      const emoji = alert.direction === "above" ? "🚀" : "📉";
      await sendTelegramMessage(
        `${emoji} <b>Alerta de preço atingido!</b>\n\n` +
        `<b>${alert.symbol}</b> está $${price.toLocaleString("en-US", { maximumFractionDigits: 6 })} ` +
        `(alvo: ${dir} $${alert.targetPrice.toLocaleString("en-US", { maximumFractionDigits: 6 })})`
      );
      await db.update(priceAlerts)
        .set({ active: "false", triggeredAt: new Date() })
        .where(eq(priceAlerts.id, alert.id));
      triggered++;
    }
  }

  return NextResponse.json({ ok: true, checked: active.length, triggered });
}
