import { NextResponse } from "next/server";

// Busca moedas no CoinGecko pelo nome ou símbolo.
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  if (!q || q.length < 2) return NextResponse.json([]);

  try {
    const res = await fetch(`https://api.coingecko.com/api/v3/search?query=${encodeURIComponent(q)}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return NextResponse.json([]);
    const data = await res.json();
    const coins = (data.coins as { id: string; symbol: string; name: string; thumb: string }[])
      .slice(0, 8)
      .map((c) => ({ id: c.id, symbol: c.symbol.toUpperCase(), name: c.name, thumb: c.thumb }));
    return NextResponse.json(coins);
  } catch {
    return NextResponse.json([]);
  }
}
