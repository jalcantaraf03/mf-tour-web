import type { PriceRuleDto } from './types';

export const PRICE_PLACEHOLDER = '[precio]';
export const STOP_PLACEHOLDER = '[valor]';

export type PriceInput = {
  passengers?: number;
  hasStop?: boolean;
  /** "HH:MM" (24 h) */
  time?: string;
};

export type ReferencePrice = {
  /** null cuando la regla todavía es un placeholder */
  amount: number | null;
  /** Texto listo para mostrar: "35.000" o "[precio]" */
  label: string;
};

/** Formato chileno con punto de miles. */
export function formatCLP(n: number): string {
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function isNight(time: string | undefined, startHour: number, endHour: number): boolean {
  const m = /^(\d{1,2}):(\d{2})$/.exec(time ?? '');
  if (!m) return false;
  const h = Number(m[1]);
  return startHour > endHour ? h >= startHour || h < endHour : h >= startHour && h < endHour;
}

/**
 * Precio referencial "desde": base + recargo por parada + pasajeros extra sobre N + recargo nocturno.
 * Sin base definida devuelve el placeholder (no se inventan precios).
 */
export function referencePrice(rule: PriceRuleDto | undefined, input: PriceInput = {}): ReferencePrice {
  if (!rule || rule.basePrice == null) return { amount: null, label: PRICE_PLACEHOLDER };
  let amount = rule.basePrice;
  const pax = input.passengers ?? 0;
  if (input.hasStop && rule.stopSurcharge != null) amount += rule.stopSurcharge;
  if (rule.extraPaxThreshold != null && rule.extraPaxSurcharge != null && pax > rule.extraPaxThreshold) {
    amount += (pax - rule.extraPaxThreshold) * rule.extraPaxSurcharge;
  }
  if (rule.nightSurcharge != null && isNight(input.time, rule.nightStartHour, rule.nightEndHour)) {
    amount += rule.nightSurcharge;
  }
  return { amount, label: formatCLP(amount) };
}
