// O dia do câmbio vira às 17h de Nova York (domingo 17h já é segunda-feira).
const NY = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/New_York",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  hourCycle: "h23",
});

export function fxTradingDay(at: Date): string {
  const p = Object.fromEntries(NY.formatToParts(at).map((x) => [x.type, x.value]));
  return new Date(Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour + 7)).toISOString().slice(0, 10);
}

// Último preço por hora de cada dia de câmbio já encerrado.
export function hourlyToFxDaily(bars: Array<{ date: Date; close: number }>, now = new Date()): Array<{ date: Date; close: number }> {
  const today = fxTradingDay(now);
  const byDay = new Map<string, number>();
  for (const b of [...bars].sort((a, b) => a.date.getTime() - b.date.getTime())) {
    const day = fxTradingDay(b.date);
    const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
    if (day < today && weekday !== 0 && weekday !== 6) byDay.set(day, b.close);
  }
  return [...byDay].map(([day, close]) => ({ date: new Date(`${day}T00:00:00Z`), close }));
}
