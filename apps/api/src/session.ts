import type { FastifyReply, FastifyRequest } from 'fastify';

export const SESSION_COOKIE = 'mf_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7;

export function setSession(reply: FastifyReply, userId: string, secure: boolean) {
  const expires = Date.now() + SESSION_TTL_MS;
  reply.setCookie(SESSION_COOKIE, `${userId}.${expires}`, {
    signed: true,
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge: SESSION_TTL_MS / 1000,
  });
}

export function clearSession(reply: FastifyReply) {
  reply.clearCookie(SESSION_COOKIE, { path: '/' });
}

/** Devuelve el id del admin si la cookie firmada es válida y no venció. */
export function readSession(req: FastifyRequest): string | null {
  const raw = req.cookies[SESSION_COOKIE];
  if (!raw) return null;
  const un = req.unsignCookie(raw);
  if (!un.valid || !un.value) return null;
  const idx = un.value.lastIndexOf('.');
  if (idx < 0) return null;
  const expires = Number(un.value.slice(idx + 1));
  if (!Number.isFinite(expires) || expires < Date.now()) return null;
  return un.value.slice(0, idx);
}
