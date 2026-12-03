import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { priceAlerts } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

// GET /api/alertas — lista todos os alertas
export async function GET() {
  try {
    const rows = await db.select().from(priceAlerts).orderBy(desc(priceAlerts.createdAt));
    return NextResponse.json(rows);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}

// POST /api/alertas — cria um alerta
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { coinId, coinSymbol, targetPrice, direction } = body;
    if (!coinId || !coinSymbol || !targetPrice || !direction) {
      return NextResponse.json({ error: "campos obrigatórios: coinId, coinSymbol, targetPrice, direction" }, { status: 400 });
    }
    if (direction !== "above" && direction !== "below") {
      return NextResponse.json({ error: "direction deve ser 'above' ou 'below'" }, { status: 400 });
    }
    const [row] = await db.insert(priceAlerts).values({
      coinId,
      coinSymbol: coinSymbol.toUpperCase(),
      targetPrice: Number(targetPrice),
      direction,
    }).returning();
    return NextResponse.json(row, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}

// DELETE /api/alertas?id=X — remove um alerta
export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get("id"));
    if (!id) return NextResponse.json({ error: "id obrigatório" }, { status: 400 });
    await db.delete(priceAlerts).where(eq(priceAlerts.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
