import { describe, expect, it } from 'vitest';
import { PROTOTYPE_CATALOG as C } from './prototype-data';
import { quoteInputSchema } from './schemas';

describe('PROTOTYPE_CATALOG', () => {
  it('trae el contenido del prototipo con placeholders', () => {
    expect(C.experiences.map((e) => e.slug)).toEqual(['nieve', 'vinas', 'costa', 'cajon', 'city']);
    expect(C.services).toHaveLength(5);
    expect(C.routes).toHaveLength(5);
    expect(C.faqs).toHaveLength(6);
    expect(C.priceRules.every((r) => r.basePrice === null)).toBe(true);
    expect(C.settings.anfitrion).toBe('[Nombre]');
  });
});

describe('quoteInputSchema', () => {
  const ok = {
    intent: 'traslado',
    service: 'aeropuerto',
    serviceLabel: 'Aeropuerto · ida a SCL',
    origin: 'Providencia',
    destination: 'Aeropuerto SCL',
    passengers: 2,
    bags: 2,
    name: 'Ana',
    phone: '9 1234 5678',
    channel: 'whatsapp',
  };
  it('acepta un pedido válido', () => {
    expect(quoteInputSchema.safeParse(ok).success).toBe(true);
  });
  it('rechaza datos fuera de rango', () => {
    expect(quoteInputSchema.safeParse({ ...ok, passengers: 99 }).success).toBe(false);
    expect(quoteInputSchema.safeParse({ ...ok, name: '' }).success).toBe(false);
    expect(quoteInputSchema.safeParse({ ...ok, channel: 'sms' }).success).toBe(false);
  });
});
