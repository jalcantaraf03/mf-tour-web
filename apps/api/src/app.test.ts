import { describe, expect, it } from 'vitest';
import type { PrismaClient } from '@prisma/client';
import { buildApp } from './app';

// Estas pruebas no tocan la base: validan lo que se resuelve antes de llegar a Prisma.
const prisma = {} as PrismaClient;
const config = {
  DATABASE_URL: 'x',
  API_PORT: 0,
  WEB_ORIGIN: 'http://localhost:3101',
  SESSION_SECRET: 'a'.repeat(32),
  NODE_ENV: 'test',
};

describe('api (sin base de datos)', () => {
  it('GET /health responde ok', async () => {
    const app = await buildApp({ prisma, config });
    const res = await app.inject({ method: 'GET', url: '/health' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ ok: true });
  });

  it('POST /quotes rechaza un cuerpo inválido con 400', async () => {
    const app = await buildApp({ prisma, config });
    const res = await app.inject({ method: 'POST', url: '/quotes', payload: { name: 'x' } });
    expect(res.statusCode).toBe(400);
  });

  it('GET /admin/quotes sin sesión responde 401', async () => {
    const app = await buildApp({ prisma, config });
    const res = await app.inject({ method: 'GET', url: '/admin/quotes' });
    expect(res.statusCode).toBe(401);
  });

  it('una cookie de sesión falsa no entra', async () => {
    const app = await buildApp({ prisma, config });
    const res = await app.inject({
      method: 'GET',
      url: '/admin/me',
      headers: { cookie: 'mf_session=fake.123' },
    });
    expect(res.statusCode).toBe(401);
  });
});
