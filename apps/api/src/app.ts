import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import type { PrismaClient } from '@prisma/client';
import type { Config } from './config';
import { publicRoutes } from './routes/public';
import { adminRoutes } from './routes/admin';

export async function buildApp(opts: { prisma: PrismaClient; config: Config; logger?: boolean }) {
  const app = Fastify({ logger: opts.logger ?? false, trustProxy: true });

  await app.register(cors, {
    origin: [opts.config.WEB_ORIGIN],
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
  });
  await app.register(cookie, { secret: opts.config.SESSION_SECRET });
  await app.register(rateLimit, { global: false });

  app.get('/health', async () => ({ ok: true }));
  await app.register(publicRoutes, { prisma: opts.prisma });
  await app.register(adminRoutes, {
    prisma: opts.prisma,
    secureCookie: opts.config.NODE_ENV === 'production',
  });

  return app;
}
