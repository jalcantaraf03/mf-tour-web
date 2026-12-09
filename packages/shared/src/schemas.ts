import { z } from 'zod';
import { QUOTE_STATUSES } from './types';

const text = (max: number) => z.string().trim().max(max);
const dateStr = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .or(z.literal(''))
  .nullish();
const timeStr = z
  .string()
  .regex(/^\d{2}:\d{2}$/)
  .or(z.literal(''))
  .nullish();

export const quoteInputSchema = z.object({
  intent: z.enum(['traslado', 'experiencia']),
  service: z.enum(['aeropuerto', 'evento', 'empresa', 'horas', 'otro', 'tour']),
  serviceLabel: text(120).min(1),
  experienceSlug: text(60).nullish(),
  origin: text(200).min(1),
  destination: text(200).min(1),
  stop: text(200).nullish(),
  date: dateStr,
  time: timeStr,
  passengers: z.number().int().min(1).max(15),
  bags: z.number().int().min(0).max(15),
  hours: z.number().int().min(2).max(12).nullish(),
  flight: text(40).nullish(),
  name: text(100).min(1),
  phone: text(30).min(6),
  channel: z.enum(['whatsapp', 'llamada']),
  lang: z.enum(['es', 'en', 'pt']).default('es'),
  utm: z
    .object({
      source: text(100).nullish(),
      medium: text(100).nullish(),
      campaign: text(100).nullish(),
      content: text(100).nullish(),
    })
    .optional(),
  sourcePage: text(300).nullish(),
  /** Honeypot: las personas no lo ven ni lo completan. */
  website: z.string().max(200).optional(),
});
export type QuoteInput = z.infer<typeof quoteInputSchema>;

export const priceRequestSchema = z.object({
  key: text(60).min(1),
  passengers: z.number().int().min(1).max(15).optional(),
  hasStop: z.boolean().optional(),
  time: z
    .string()
    .regex(/^\d{2}:\d{2}$/)
    .optional(),
});
export type PriceRequest = z.infer<typeof priceRequestSchema>;

export const loginSchema = z.object({ username: text(100).min(1), password: z.string().min(1).max(200) });

export const quoteStatusSchema = z.enum(QUOTE_STATUSES);

export const quotePatchSchema = z
  .object({ status: quoteStatusSchema.optional(), notes: z.string().max(2000).nullable().optional() })
  .refine((v) => v.status !== undefined || v.notes !== undefined, { message: 'Nada que actualizar' });
