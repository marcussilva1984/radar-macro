// Taxas de juros de referência dos bancos centrais, por moeda. Manual — não existe fonte
// grátis confiável/estruturada pra isso; atualize quando algum BC mudar a taxa (a timeline
// de eventos em / já avisa quando isso acontece). Conferidas nos sites oficiais em 19/12/2026
// (Fed e BoE no dado oficial; BCE, BoJ, RBA, RBNZ e SNB pela cobertura da decisão de dezembro).
export interface PolicyRateInfo {
  rate: number;
  bank: string;
  lastChange: string; // data da última mudança conhecida (AAAA-MM-DD) ou "" se não confirmada
}

export const POLICY_RATE_INFO: Record<string, PolicyRateInfo> = {
  USD: { rate: 4.25, bank: "Fed (topo da banda)", lastChange: "2026-12-09" },
  EUR: { rate: 2.75, bank: "BCE (depósito)", lastChange: "2026-12-17" },
  GBP: { rate: 4.0, bank: "BoE", lastChange: "2026-11-05" },
  CHF: { rate: 0.0, bank: "SNB", lastChange: "" },
  JPY: { rate: 1.5, bank: "BoJ", lastChange: "2026-12-18" },
  AUD: { rate: 4.85, bank: "RBA", lastChange: "" },
  NZD: { rate: 3.0, bank: "RBNZ", lastChange: "2026-12-09" },
};

export const POLICY_RATES: Record<string, number> = Object.fromEntries(
  Object.entries(POLICY_RATE_INFO).map(([currency, info]) => [currency, info.rate])
);

export const POLICY_RATES_UPDATED_AT = "2026-12-19";

// Depois disso o painel de carry avisa que as taxas podem estar velhas. BoE e RBA se reúnem
// mensalmente, então 20 dias captura qualquer reunião que tenha passado sem atualização.
export const POLICY_RATES_STALE_AFTER_DAYS = 20;

export function policyRatesAgeDays(now: Date = new Date()): number {
  return Math.floor((now.getTime() - new Date(`${POLICY_RATES_UPDATED_AT}T12:00:00Z`).getTime()) / 86_400_000);
}
