import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { flowSeries } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { FLOW_SYMBOLS } from "@/lib/sources/flowSymbols";
import { fetchDailyCloses } from "@/lib/sources/yahoo";
import { FRED_INDICES, fetchFredSeries } from "@/lib/sources/fredIndices";

export const maxDuration = 60;

export async function GET(req: Request) {
  const auth = req.headers.get("authorization");
  if (!process.env.CRON_SECRET || auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const results: Record<string, number | string> = {};

  for (const { symbol, yahoo } of FLOW_SYMBOLS) {
    try {
      // Se há menos de 60 dias de dados históricos, faz backfill de 90 dias de uma vez.
      const oldest = await db
        .select({ date: flowSeries.date })
        .from(flowSeries)
        .where(eq(flowSeries.symbol, symbol))
        .orderBy(flowSeries.date)
        .limit(1);
      const daysBack = oldest.length === 0 || (Date.now() - oldest[0].date.getTime()) < 60 * 86_400_000 ? 90 : 10;
      const closes = await fetchDailyCloses(yahoo, daysBack);
      let inserted = 0;
      for (let i = 0; i < closes.length; i++) {
        const prev = closes[i - 1];
        const changePct = prev ? ((closes[i].close - prev.close) / prev.close) * 100 : null;
        await db
          .insert(flowSeries)
          .values({
            symbol,
            date: closes[i].date,
            close: closes[i].close,
            changePct,
          })
          .onConflictDoUpdate({
            target: [flowSeries.symbol, flowSeries.date],
            set: { close: closes[i].close, changePct },
          });
        inserted++;
      }
      results[symbol] = inserted;
    } catch (err) {
      results[symbol] = `erro: ${(err as Error).message}`;
    }
  }

  for (const { symbol, seriesId } of FRED_INDICES) {
    try {
      const oldest = await db
        .select({ date: flowSeries.date })
        .from(flowSeries)
        .where(eq(flowSeries.symbol, symbol))
        .orderBy(flowSeries.date)
        .limit(1);
      const daysBack = oldest.length === 0 || (Date.now() - oldest[0].date.getTime()) < 60 * 86_400_000 ? 90 : 10;
      const closes = await fetchFredSeries(seriesId, daysBack);
      let inserted = 0;
      for (let i = 0; i < closes.length; i++) {
        const prev = closes[i - 1];
        const changePct = prev ? ((closes[i].close - prev.close) / prev.close) * 100 : null;
        await db
          .insert(flowSeries)
          .values({ symbol, date: closes[i].date, close: closes[i].close, changePct })
          .onConflictDoUpdate({
            target: [flowSeries.symbol, flowSeries.date],
            set: { close: closes[i].close, changePct },
          });
        inserted++;
      }
      results[symbol] = inserted;
    } catch (err) {
      results[symbol] = `erro: ${(err as Error).message}`;
    }
  }

  return NextResponse.json({ ok: true, results });
}
