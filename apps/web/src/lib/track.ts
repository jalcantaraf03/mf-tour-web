/** Cada evento va a dataLayer (listo para Google Tag Manager cuando se conecte). */
export function track(name: string, params: Record<string, unknown> = {}) {
  if (typeof window === 'undefined') return;
  const w = window as unknown as { dataLayer?: Record<string, unknown>[] };
  (w.dataLayer = w.dataLayer || []).push({ event: name, ...params });
}

const UTM_KEY = 'mf_utm';
const UTM_FIELDS = ['source', 'medium', 'campaign', 'content'] as const;
export type Utm = Partial<Record<(typeof UTM_FIELDS)[number], string>>;

/** Guarda los UTM de la primera visita (no pisa los ya guardados). */
export function captureUtm() {
  try {
    if (localStorage.getItem(UTM_KEY)) return;
    const q = new URLSearchParams(location.search);
    const utm: Utm = {};
    for (const f of UTM_FIELDS) {
      const v = q.get('utm_' + f);
      if (v) utm[f] = v.slice(0, 100);
    }
    if (Object.keys(utm).length) localStorage.setItem(UTM_KEY, JSON.stringify(utm));
  } catch {
    /* sin storage: no pasa nada */
  }
}

export function readUtm(): Utm | undefined {
  try {
    const raw = localStorage.getItem(UTM_KEY);
    return raw ? (JSON.parse(raw) as Utm) : undefined;
  } catch {
    return undefined;
  }
}
