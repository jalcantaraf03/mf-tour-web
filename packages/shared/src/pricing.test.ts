import { describe, expect, it } from 'vitest';
import { formatCLP, referencePrice } from './pricing';
import type { PriceRuleDto } from './types';

const rule = (over: Partial<PriceRuleDto> = {}): PriceRuleDto => ({
  key: 'aeropuerto',
  basePrice: 30000,
  stopSurcharge: 5000,
  extraPaxThreshold: 4,
  extraPaxSurcharge: 3000,
  nightSurcharge: 4000,
  nightStartHour: 22,
  nightEndHour: 6,
  ...over,
});

describe('formatCLP', () => {
  it('usa punto de miles', () => {
    expect(formatCLP(950)).toBe('950');
    expect(formatCLP(35000)).toBe('35.000');
    expect(formatCLP(1234567)).toBe('1.234.567');
  });
});

describe('referencePrice', () => {
  it('devuelve el placeholder si no hay regla o base', () => {
    expect(referencePrice(undefined)).toEqual({ amount: null, label: '[precio]' });
    expect(referencePrice(rule({ basePrice: null }), { hasStop: true })).toEqual({
      amount: null,
      label: '[precio]',
    });
  });
  it('devuelve la base sin recargos', () => {
    expect(referencePrice(rule(), { passengers: 2, time: '10:00' })).toEqual({
      amount: 30000,
      label: '30.000',
    });
  });
  it('suma el recargo por parada', () => {
    expect(referencePrice(rule(), { hasStop: true }).amount).toBe(35000);
  });
  it('suma pasajeros extra solo sobre el umbral', () => {
    expect(referencePrice(rule(), { passengers: 4 }).amount).toBe(30000);
    expect(referencePrice(rule(), { passengers: 6 }).amount).toBe(36000);
  });
  it('suma el recargo nocturno dentro de la ventana, incluso cruzando medianoche', () => {
    expect(referencePrice(rule(), { time: '23:30' }).amount).toBe(34000);
    expect(referencePrice(rule(), { time: '05:59' }).amount).toBe(34000);
    expect(referencePrice(rule(), { time: '06:00' }).amount).toBe(30000);
    expect(referencePrice(rule(), { time: '21:59' }).amount).toBe(30000);
  });
  it('ignora recargos sin valor definido', () => {
    const r = rule({ stopSurcharge: null, nightSurcharge: null, extraPaxSurcharge: null });
    expect(referencePrice(r, { hasStop: true, passengers: 9, time: '23:00' }).amount).toBe(30000);
  });
  it('combina todos los recargos', () => {
    expect(referencePrice(rule(), { hasStop: true, passengers: 5, time: '23:00' }).label).toBe('42.000');
  });
});
