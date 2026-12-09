import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from 'fastify';
import type { Prisma, PrismaClient } from '@prisma/client';
import argon2 from 'argon2';
import { loginSchema, quotePatchSchema, quoteStatusSchema } from '@mftour/shared';
import { z } from 'zod';
import { clearSession, readSession, setSession } from '../session';

type Opts = { prisma: PrismaClient; secureCookie: boolean };

const listQuerySchema = z.object({
  status: quoteStatusSchema.optional(),
  q: z.string().trim().max(100).optional(),
  limit: z.coerce.number().int().min(1).max(200).default(100),
  offset: z.coerce.number().int().min(0).default(0),
});

// Hash válido para igualar el tiempo de respuesta cuando el usuario no existe.
const DUMMY_HASH_PROMISE = argon2.hash('no-such-user');

export const adminRoutes: FastifyPluginAsync<Opts> = async (app, { prisma, secureCookie }) => {
  const requireAdmin = async (req: FastifyRequest, reply: FastifyReply) => {
    const id = readSession(req);
    const user = id ? await prisma.adminUser.findUnique({ where: { id } }) : null;
    if (!user) return reply.code(401).send({ error: 'unauthorized' });
  };

  app.post(
    '/admin/login',
    { config: { rateLimit: { max: 8, timeWindow: '1 minute' } } },
    async (req, reply) => {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) return reply.code(400).send({ error: 'invalid' });
      const user = await prisma.adminUser.findUnique({ where: { username: parsed.data.username } });
      const hash = user?.passwordHash ?? (await DUMMY_HASH_PROMISE);
      const ok = await argon2.verify(hash, parsed.data.password).catch(() => false);
      if (!user || !ok) return reply.code(401).send({ error: 'credenciales inválidas' });
      setSession(reply, user.id, secureCookie);
      return { ok: true, username: user.username };
    },
  );

  app.post('/admin/logout', async (_req, reply) => {
    clearSession(reply);
    return { ok: true };
  });

  app.get('/admin/me', { preHandler: requireAdmin }, async (req) => {
    const user = await prisma.adminUser.findUnique({ where: { id: readSession(req)! } });
    return { username: user?.username };
  });

  app.get('/admin/quotes', { preHandler: requireAdmin }, async (req, reply) => {
    const parsed = listQuerySchema.safeParse(req.query);
    if (!parsed.success) return reply.code(400).send({ error: 'invalid' });
    const { status, q, limit, offset } = parsed.data;
    const where: Prisma.QuoteWhereInput = {};
    if (status) where.status = status;
    if (q) {
      where.OR = (['name', 'phone', 'origin', 'destination'] as const).map((f) => ({
        [f]: { contains: q, mode: 'insensitive' },
      }));
    }
    const [items, total] = await Promise.all([
      // El orden del enum deja "nuevo" arriba; dentro de cada estado, lo más reciente primero.
      prisma.quote.findMany({
        where,
        orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
        take: limit,
        skip: offset,
      }),
      prisma.quote.count({ where }),
    ]);
    return { total, items };
  });

  app.patch<{ Params: { id: string } }>(
    '/admin/quotes/:id',
    { preHandler: requireAdmin },
    async (req, reply) => {
      const parsed = quotePatchSchema.safeParse(req.body);
      if (!parsed.success) return reply.code(400).send({ error: 'invalid', issues: parsed.error.issues });
      try {
        return await prisma.quote.update({ where: { id: req.params.id }, data: parsed.data });
      } catch {
        return reply.code(404).send({ error: 'not_found' });
      }
    },
  );
};
