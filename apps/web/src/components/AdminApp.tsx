'use client';
import { useCallback, useEffect, useState } from 'react';
import { buildWhatsAppUrl, chileanWhatsAppNumber, QUOTE_STATUSES, type QuoteStatus } from '@mftour/shared';
import { Ico } from './Ico';

type Quote = {
  id: string;
  service: string;
  serviceLabel: string;
  origin: string;
  destination: string;
  stop: string | null;
  travelDate: string | null;
  travelTime: string | null;
  passengers: number;
  bags: number;
  flight: string | null;
  name: string;
  phone: string;
  channel: 'whatsapp' | 'llamada';
  referencePrice: string | null;
  status: QuoteStatus;
  notes: string | null;
  createdAt: string;
};

const fmtDate = (iso: string | null) =>
  iso ? iso.slice(0, 10).split('-').reverse().join('-') : '[por definir]';
const fmtCreated = (iso: string) =>
  new Date(iso).toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' });

async function api(path: string, init?: RequestInit) {
  return fetch('/api' + path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
  });
}

function replyText(q: Quote) {
  const first = q.name.trim().split(' ')[0];
  return `Hola ${first}, te escribo de MF Tour por tu solicitud: ${q.serviceLabel}, ${q.origin} → ${q.destination}.`;
}

export function AdminApp() {
  const [auth, setAuth] = useState<'checking' | 'out' | 'in'>('checking');
  const [error, setError] = useState('');
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [filter, setFilter] = useState<QuoteStatus | 'todos'>('todos');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (filter !== 'todos') qs.set('status', filter);
    if (search.trim()) qs.set('q', search.trim());
    const res = await api('/admin/quotes?' + qs.toString());
    if (res.status === 401) {
      setAuth('out');
      setLoading(false);
      return;
    }
    if (res.ok) setQuotes(((await res.json()) as { items: Quote[] }).items);
    setLoading(false);
  }, [filter, search]);

  useEffect(() => {
    api('/admin/me')
      .then((r) => setAuth(r.ok ? 'in' : 'out'))
      .catch(() => setAuth('out'));
  }, []);
  useEffect(() => {
    if (auth === 'in') void load();
  }, [auth, load]);

  async function login(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    const f = new FormData(e.currentTarget);
    const res = await api('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username: f.get('username'), password: f.get('password') }),
    });
    if (res.ok) setAuth('in');
    else
      setError(
        res.status === 429 ? 'Demasiados intentos. Espera un minuto.' : 'Usuario o clave incorrectos.',
      );
  }

  async function logout() {
    await api('/admin/logout', { method: 'POST' });
    setAuth('out');
    setQuotes([]);
  }

  async function patch(id: string, body: { status?: QuoteStatus; notes?: string | null }) {
    const res = await api('/admin/quotes/' + id, { method: 'PATCH', body: JSON.stringify(body) });
    if (res.ok) {
      const updated = (await res.json()) as Quote;
      setQuotes((qs) => qs.map((q) => (q.id === id ? updated : q)));
    }
  }

  function whatsapp(q: Quote) {
    window.open(buildWhatsAppUrl(chileanWhatsAppNumber(q.phone), replyText(q)), '_blank', 'noopener');
    if (q.status === 'nuevo') void patch(q.id, { status: 'contactado' });
  }

  if (auth === 'checking')
    return (
      <div className="adm">
        <p className="muted">Cargando…</p>
      </div>
    );

  if (auth === 'out') {
    return (
      <form className="adm-login" onSubmit={login}>
        <h1 className="display" style={{ fontSize: 56 }}>
          Panel
        </h1>
        <p className="muted">Acceso del dueño de MF Tour.</p>
        <div className="field">
          <label htmlFor="u">Usuario</label>
          <input className="input" id="u" name="username" autoComplete="username" required />
        </div>
        <div className="field">
          <label htmlFor="p">Clave</label>
          <input
            className="input"
            id="p"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </div>
        {error && (
          <p className="adm-err" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn-primary btn-block" type="submit">
          Entrar
        </button>
      </form>
    );
  }

  return (
    <div className="adm">
      <div className="adm-top">
        <h1>Cotizaciones</h1>
        <button type="button" className="btn btn-ghost" onClick={() => void load()} disabled={loading}>
          {loading ? '…' : 'Actualizar'}
        </button>
        <button type="button" className="linkbtn" onClick={logout}>
          Salir
        </button>
      </div>
      <div className="field">
        <label htmlFor="s">Buscar</label>
        <input
          className="input"
          id="s"
          placeholder="Nombre, teléfono o lugar"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="adm-filters" role="group" aria-label="Filtrar por estado">
        {(['todos', ...QUOTE_STATUSES] as const).map((s) => (
          <button
            type="button"
            key={s}
            className="chip"
            aria-pressed={filter === s}
            onClick={() => setFilter(s)}
          >
            {s}
          </button>
        ))}
      </div>
      {quotes.length === 0 && !loading && <p className="muted">No hay cotizaciones con este filtro.</p>}
      {quotes.map((q) => (
        <article className={'adm-card' + (q.status === 'nuevo' ? ' is-new' : '')} key={q.id}>
          <div className="adm-head">
            <span>{q.serviceLabel}</span>
            <span>{fmtCreated(q.createdAt)}</span>
          </div>
          <div className="adm-body">
            <h2>{q.name}</h2>
            <div>
              {q.origin} → {q.destination}
              {q.stop ? ` · Parada: ${q.stop}` : ''}
            </div>
            <div className="mono muted">
              {fmtDate(q.travelDate)} {q.travelTime ?? ''} · {q.passengers} pax · {q.bags} maletas
              {q.flight ? ` · Vuelo ${q.flight}` : ''} · desde ${q.referencePrice ?? '[precio]'} ·{' '}
              {q.channel === 'llamada' ? 'pide llamada' : 'WhatsApp'}
            </div>
            <div className="adm-status" role="group" aria-label="Estado">
              {QUOTE_STATUSES.map((s) => (
                <button
                  type="button"
                  key={s}
                  aria-pressed={q.status === s}
                  onClick={() => void patch(q.id, { status: s })}
                >
                  {s}
                </button>
              ))}
            </div>
            <textarea
              className="adm-notes"
              aria-label="Notas"
              placeholder="Notas"
              defaultValue={q.notes ?? ''}
              onBlur={(e) => {
                if ((q.notes ?? '') !== e.target.value) void patch(q.id, { notes: e.target.value });
              }}
            />
            <button type="button" className="btn btn-wa btn-block" onClick={() => whatsapp(q)}>
              <Ico id="i-chat" size={18} />
              Responder por WhatsApp
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
