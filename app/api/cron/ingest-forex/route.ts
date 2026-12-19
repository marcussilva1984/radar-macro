import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { flowSeries } from "@/lib/db/schema";
import { FX_PAIRS } from "@/lib/sources/forexSymbols";
import { fetchDailyCloses } from "@/lib/sources/yahoo";
import { hourlyToFxDaily } from "@/lib/fxDay";
import { mapWithConcurrency } from "@/lib/concurrency";
import { notifyNewCarry } from "@/lib/carryAlerts";
import { sql } from "drizzle-orm";

export const maxDuration = 60;

export async function GET(req: Request) {
  const auth = req.headers.get("authorization");
  if (!process.env.CRON_SECRET || auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const results: Record<string, number | string> = {};

  let failures = 0;

  // A barra diária de câmbio do Yahoo traz o fechamento do dia anterior; por isso o dia é
  // montado a partir das barras de 1 hora. 130 dias cobrem o RSI semanal (15 semanas cheias).
  await mapWithConcurrency([...FX_PAIRS], 4, async ({ pair, yahoo }) => {
    try {
      const closes = hourlyToFxDaily(await fetchDailyCloses(yahoo, 130, "1h"));
      if (closes.length < 5) throw new Error(`só ${closes.length} dias`);
      const rows = closes.slice(1).map((c, i) => ({
        symbol: pair,
        date: c.date,
        close: c.close,
        changePct: ((c.close - closes[i].close) / closes[i].close) * 100,
      }));
      await db
        .insert(flowSeries)
        .values(rows)
        .onConflictDoUpdate({
          target: [flowSeries.symbol, flowSeries.date],
          set: { close: sql`excluded.close`, changePct: sql`excluded.change_pct` },
        });
      results[pair] = rows.length;
    } catch (err) {
      failures++;
      results[pair] = `erro: ${(err as Error).message}`;
    }
  });

  // Com par faltando, um carry sumiria e voltaria amanhã como "novo".
  let newCarry: number | string = "pulado: faltou cotação";
  if (failures === 0) {
    try {
      newCarry = await notifyNewCarry();
    } catch (err) {
      newCarry = `erro: ${(err as Error).message}`;
    }
  }

  return NextResponse.json({ ok: failures === 0, results, newCarry });
}
