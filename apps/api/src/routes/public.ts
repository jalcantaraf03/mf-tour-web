import type { FastifyPluginAsync } from 'fastify';
import type { PrismaClient } from '@prisma/client';
import { priceRequestSchema, quoteInputSchema, referencePrice, type PriceRuleDto } from '@mftour/shared';
import { loadCatalog } from '../catalog';

async function findRule(prisma: PrismaClient, key: string): Promise<PriceRuleDto | undefined> {
  const r = await prisma.priceRule.findUnique({ where: { key } });
  return r ?? undefined;
}

export const publicRoutes: FastifyPluginAsync<{ prisma: PrismaClient }> = async (app, { prisma }) => {
  app.get('/catalog', async () => loadCatalog(prisma));

  app.post('/quotes/price', async (req, reply) => {
    const parsed = priceRequestSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: 'invalid', issues: parsed.error.issues });
    const { key, ...input } = parsed.data;
    return referencePrice(await findRule(prisma, key), input);
  });

  app.post('/quotes', { config: { rateLimit: { max: 10, timeWindow: '1 minute' } } }, async (req, reply) => {
    const parsed = quoteInputSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: 'invalid', issues: parsed.error.issues });
    const q = parsed.data;

    // Honeypot: si un bot completó el campo oculto, respondemos igual pero no guardamos nada.
    if (q.website) return reply.code(201).send({ ok: true });

    const key = q.intent === 'experiencia' && q.experienceSlug ? q.experienceSlug : q.service;
    const price = referencePrice(await findRule(prisma, key), {
      passengers: q.passengers,
      hasStop: !!q.stop,
      time: q.time || undefined,
    });

    const row = await prisma.quote.create({
      data: {
        service: q.service,
        serviceLabel: q.serviceLabel,
        experienceSlug: q.experienceSlug ?? null,
        origin: q.origin,
        destination: q.destination,
        stop: q.stop || null,
        travelDate: q.date ? new Date(q.date + 'T00:00:00.000Z') : null,
        travelTime: q.time || null,
        passengers: q.passengers,
        bags: q.bags,
        hours: q.hours ?? null,
        flight: q.flight || null,
        name: q.name,
        phone: q.phone,
        channel: q.channel,
        referencePrice: price.label,
        referenceAmount: price.amount,
        lang: q.lang,
        utmSource: q.utm?.source ?? null,
        utmMedium: q.utm?.medium ?? null,
        utmCampaign: q.utm?.campaign ?? null,
        utmContent: q.utm?.content ?? null,
        sourcePage: q.sourcePage ?? null,
      },
    });
    return reply.code(201).send({ ok: true, id: row.id, referencePrice: price.label });
  });
};
