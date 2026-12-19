import "server-only";
import { db } from "@/lib/db/client";
import { priceAlerts } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getCoinMarkets } from "@/lib/sources/coingecko";
import { distancePct } from "@/lib/alertDistance";

export interface NearAlert {
  id: number;
  symbol: string;
  direction: string;
  targetPrice: number;
  current: number;
  distance: number;
}

export async function getNearestAlerts(limit = 5): Promise<NearAlert[]> {
  const active = await db.select().from(priceAlerts).where(eq(priceAlerts.active, "true"));
  const ids = [...new Set(active.map((a) => a.coinId).filter((x): x is string => Boolean(x)))].sort();
  if (ids.length === 0) return [];
  const prices = new Map((await getCoinMarkets(ids)).map((c) => [c.id, c.price]));
  return active
    .flatMap((a) => {
      const current = a.coinId ? prices.get(a.coinId) : undefined;
      const distance = distancePct(a.direction, a.targetPrice, current);
      return current && distance !== null
        ? [{ id: a.id, symbol: a.symbol, direction: a.direction, targetPrice: a.targetPrice, current, distance }]
        : [];
    })
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit);
}
